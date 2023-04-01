import { Entity } from "@module/repository";
import { RepositoryProvider } from "@module/repository/common/repository";
import { Module } from "@nestjs/common";
import { FileController } from "./file.controller";
import { FileService } from "./file.service";
import { FileSqlRepository } from "./repository/file-sql.repository";

@Module({
    providers: [
        FileService,
        RepositoryProvider(Entity.FILE, FileSqlRepository),
    ],
    controllers: [FileController],
})
export class FileModule {}
