import { Module } from "@nestjs/common";
import { FileService } from "./file.service";
import { FileController } from "./file.controller";
import { RepositoryProvider } from "@module/repository/common/repository";
import { Entity } from "@module/repository";
import { FileMongoRepository } from "@module/file/repository/file-mongo.repository";

@Module({
    providers: [
        FileService,
        RepositoryProvider(Entity.FILE, FileMongoRepository),
    ],
    controllers: [FileController],
})
export class FileModule {}
