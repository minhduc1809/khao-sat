import { Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { InternalController } from "@common/decorator/route.decorator";
import { FileService } from "./file.service";
import { MessagePattern, Transport } from "@nestjs/microservices";

@InternalController("file")
export class FileInternalController {
    constructor(private readonly fileService: FileService) {}

    @Post("migrate")
    async migrate() {
        return this.fileService.migrateDbToS3();
    }


    @MessagePattern("file/migrate", Transport.TCP)
    async migrateDataTcp() {
        return this.fileService.migrateDbToS3();
    }

    @MessagePattern("upsert", Transport.TCP)
    async UpsertFileTcp(data: { fileId: string; updateData: any }) {
        return this.fileService.UpsertFileTcp(data.fileId, data.updateData);
    }
}


