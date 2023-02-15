import { File } from "@common/entities/file.entity";
import { BaseService } from "@config/service/base.service";
import { CreateFileDto } from "@module/file/dto/create-file.dto";
import { FileRepository } from "@module/file/repository/file-repository.interface";
import { Table } from "@module/repository";
import { InjectRepository } from "@module/repository/common/repository";
import { Injectable } from "@nestjs/common";

@Injectable()
export class FileService extends BaseService<File, FileRepository> {
    constructor(
        @InjectRepository(Table.FILE)
        private readonly fileRepository: FileRepository,
    ) {
        super(fileRepository);
    }

    async createFile(
        dto: CreateFileDto,
        file: Express.Multer.File,
    ): Promise<File> {
        return null;
    }
}
