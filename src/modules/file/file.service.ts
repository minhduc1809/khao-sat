import { Sentry } from "@common/constant";
import { Configuration } from "@config/configuration";
import { ApiError } from "@config/exception/api-error";
import { AccessJwtPayload } from "@module/auth/auth.interface";
import { FileRepository } from "@module/file/repository/file-repository.interface";
import { InjectMinioClient, MinioClient } from "@module/minio/minio.provider";
import { Entity } from "@module/repository";
import { CreateDocument } from "@module/repository/common/base-repository.interface";
import { InjectRepository } from "@module/repository/common/repository";
import { SettingKey } from "@module/setting/common/constant";
import { SettingService } from "@module/setting/setting.service";
import { User } from "@module/user/entities/user.entity";
import {
    Injectable,
    Logger,
    NotImplementedException,
    OnApplicationBootstrap,
    UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { NextFunction, Request, Response } from "express";
import { extname } from "path";
import { v4 } from "uuid";
import { FileScope, FileStorageType } from "./common/constant";
import { CreateFileResponseDto } from "./dto/create-file-response.dto";
import { CreateFileDto } from "./dto/create-file.dto";
import { File } from "./entities/file.entity";

@Injectable()
export class FileService implements OnApplicationBootstrap {
    constructor(
        @InjectRepository(Entity.FILE)
        private readonly fileRepository: FileRepository,
        @InjectMinioClient()
        private readonly minioClient: MinioClient,
        private readonly configService: ConfigService<Configuration>,
        private readonly settingService: SettingService,
        private readonly jwtService: JwtService,
    ) {}

    async onApplicationBootstrap() {
        const setting = await this.settingService.getSettingValue(
            SettingKey.FILE_STORAGE,
        );
        const fileStorageType = this.configService.get(
            "server.defaultFileStorage",
            {
                infer: true,
            },
        );
        if (!setting) {
            await this.settingService.setSettingValue(SettingKey.FILE_STORAGE, {
                type: fileStorageType,
            });
            Logger.verbose("File setting initialized", FileService.name);
        }
    }

    private async getUrl(file: File) {
        const serverAddress = this.configService.get("server.address", {
            infer: true,
        });
        return `${serverAddress}/file/${file._id}/${encodeURIComponent(
            file.name,
        )}`;
    }

    private async createFileData(file: Express.Multer.File) {
        const setting = await this.settingService.getSettingValue(
            SettingKey.FILE_STORAGE,
        );
        let data: string;
        const filename = Buffer.from(file.originalname, "latin1").toString(
            "utf8",
        );
        switch (setting.type) {
            case FileStorageType.DATABASE: {
                data = file.buffer.toString("base64");
                break;
            }
            case FileStorageType.S3: {
                const { bucket } = this.configService.get("minio", {
                    infer: true,
                });
                data = `${Date.now()}_${v4()}${extname(
                    file.originalname,
                ).toLowerCase()}`;
                await this.minioClient.putObject(bucket, data, file.buffer, {
                    filename: encodeURIComponent(filename),
                });
                break;
            }
            default: {
                throw new NotImplementedException();
            }
        }
        return { data, filename, setting };
    }

    async create(
        user: User,
        dto: CreateFileDto,
        file: Express.Multer.File,
    ): Promise<CreateFileResponseDto> {
        const { data, filename, setting } = await this.createFileData(file);
        const doc: CreateDocument<File> = {
            ...dto,
            name: filename,
            author: user._id,
            authorName:
                user.fullname ||
                [user.lastname, user.firstname].filter(Boolean).join(" ") ||
                user.username,
            mimetype: file.mimetype,
            storageType: setting.type,
            size: file.size,
            data,
        };
        const resFile = await this.fileRepository.create(doc);
        const url = await this.getUrl(resFile);
        resFile.data = undefined;
        return { file: resFile, url };
    }

    private validateJwt(bearerToken: string): AccessJwtPayload {
        const secret = this.configService.get("jwt.secret", {
            infer: true,
        });
        if (bearerToken?.substring(0, 7)?.toLowerCase() === "bearer ") {
            const jwt = bearerToken.substring(7);
            try {
                return this.jwtService.verify(jwt, { secret });
            } catch (err) {
                throw new UnauthorizedException();
            }
        } else {
            throw new UnauthorizedException();
        }
    }

    private async accessFile(id: string, req: Request) {
        // TODO: Phân quyền đọc file
        const file = await this.fileRepository.getById(id);
        if (!file) {
            throw ApiError.NotFound("error-file-not-found");
        }
        let payload: AccessJwtPayload;
        switch (file.scope) {
            case FileScope.INTERNAL: {
                try {
                    payload = this.validateJwt(req.headers.authorization);
                } catch (err) {
                    Sentry.captureException(err);
                    throw ApiError.NotFound("error-file-not-found");
                }
                break;
            }
            case FileScope.PRIVATE: {
                try {
                    payload = this.validateJwt(req.headers.authorization);
                } catch (err) {
                    Sentry.captureException(err);
                    throw ApiError.NotFound("error-file-not-found");
                }
                if (file.author !== payload.sub.user) {
                    throw ApiError.NotFound("error-file-not-found");
                }
                break;
            }
            case FileScope.PUBLIC:
            default: {
                try {
                    payload = this.validateJwt(req.headers.authorization);
                } catch (err) {
                    payload = null;
                }
            }
        }
        return { file, payload };
    }

    async getFileData(
        user: User,
        id: string,
        req: Request,
        res: Response,
        next: NextFunction,
    ) {
        const { file } = await this.accessFile(id, req);

        switch (file.storageType) {
            case FileStorageType.DATABASE: {
                if (file) {
                    res.setHeader("Content-Type", file.mimetype);
                    return res.end(Buffer.from(file.data, "base64"));
                } else {
                    return next(ApiError.NotFound("error-file-not-found"));
                }
            }
            case FileStorageType.S3: {
                if (file) {
                    const { bucket } = this.configService.get("minio", {
                        infer: true,
                    });
                    const stream = await this.minioClient.getObject(
                        bucket,
                        file.data,
                    );
                    res.setHeader("Content-Type", file.mimetype);
                    return stream.pipe(res);
                } else {
                    return next(ApiError.NotFound("error-file-not-found"));
                }
                break;
            }
        }
    }

    async getFileBuffer(id: string) {
        const file = await this.fileRepository.getById(id);

        switch (file.storageType) {
            case FileStorageType.DATABASE: {
                return Buffer.from(file.data, "base64");
            }
            case FileStorageType.S3: {
                if (!file) {
                    return null;
                }
                const { bucket } = this.configService.get("minio", {
                    infer: true,
                });
                const stream = await this.minioClient.getObject(
                    bucket,
                    file.data,
                );
                const chunks = [];
                for await (const chunk of stream) {
                    chunks.push(chunk);
                }
                return Buffer.concat(chunks);
            }
        }
    }

    async deleteById(user: User, id: string): Promise<File> {
        // TODO: Phân quyền xóa file, Log xóa file
        const res = await this.fileRepository.deleteOne({
            _id: id,
            author: user._id,
        });
        if (!res) {
            throw ApiError.NotFound("error-file-not-found");
        }
        return res;
    }
}
