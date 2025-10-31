import { ApiRecordResponse } from "@common/decorator/api.decorator";
import { UploadFile } from "@common/decorator/file.decorator";
import { InternalController } from "@common/decorator/route.decorator";
import { User } from "@module/user/entities/user.entity";
import { Body, Post, UploadedFile } from "@nestjs/common";
import { MessagePattern, Transport } from "@nestjs/microservices";
import { ApiBody, ApiConsumes } from "@nestjs/swagger";
import { CreateFileInternalDto } from "./dto/create-file-internal.dto";
import { CreateFileResponseDto } from "./dto/create-file-response.dto";
import { FileService } from "./file.service";
import { FileUploadInternalTransform } from "./pipe/file-upload-internal-transform.pipe";

@InternalController("file")
export class FileInternalController {
    constructor(private readonly fileService: FileService) {}

    @Post()
    @ApiConsumes("multipart/form-data")
    @UploadFile()
    @ApiRecordResponse(CreateFileResponseDto)
    @ApiBody({ type: CreateFileInternalDto })
    async create(
        @Body(FileUploadInternalTransform) dto: CreateFileInternalDto,
        @UploadedFile() file: Express.Multer.File,
    ) {
        const { user, ...body } = dto;
        const data = await this.fileService.create(user as User, body, file);
        return data;
    }

    @Post("migrate")
    async migrate() {
        return this.fileService.migrateDbToS3();
    }

    @MessagePattern("file/migrate", Transport.TCP)
    async migrateDataTcp() {
        return this.fileService.migrateDbToS3();
    }
}
