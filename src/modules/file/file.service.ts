import { BaseService } from "@config/service/base.service";
import { CreateFileDto } from "@module/file/dto/create-file.dto";
import { FileRepository } from "@module/file/repository/file-repository.interface";
import { Entity } from "@module/repository";
import { InjectRepository } from "@module/repository/common/repository";
import { Injectable } from "@nestjs/common";
import { File } from "./entities/file.entity";

@Injectable()
export class FileService extends BaseService<File, FileRepository> {
    constructor(
        @InjectRepository(Entity.FILE)
        private readonly fileRepository: FileRepository,
    ) {
        super(fileRepository);
    }

    async createFile(
        dto: CreateFileDto,
        file: Express.Multer.File,
    ): Promise<File> {
        dto;
        file;
        return null;
    }
}
