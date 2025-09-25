import { Body, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { InternalController } from "@common/decorator/route.decorator";
import { FileService } from "./file.service";
import { InternalUpsertDto } from "./dto/internal-upsert.dto";
import { CleanupUnusedDto } from "./dto/cleanup-unused.dto";
import { MigrateDataDto } from "./dto/migrate-data-to-common.dto";
import { MessagePattern, Transport } from "@nestjs/microservices";

@InternalController("file")
export class FileInternalController {
    constructor(private readonly fileService: FileService) {}

    @Post("upsert")
    async upsertFromLink(@Body() body: InternalUpsertDto) {
        return this.fileService.internalUpsertFromLink(body);
    }

    @MessagePattern("file/upsert", Transport.TCP)
    async upsertFromLinkTcp(data: InternalUpsertDto) {
        return this.fileService.internalUpsertFromLink(data);
    }

    @Post("migrate-data")
    async migrateDataToCommon(@Body() body: MigrateDataDto) {
        return this.fileService.migrateData(body);
    }

    @MessagePattern("file/migrate-data", Transport.TCP)
    async migrateDataToCommonTcp(data: MigrateDataDto) {
        return this.fileService.migrateData(data);
    }

    @Post("cleanup-unused")
    async cleanupUnused(@Body() body: CleanupUnusedDto) {
        return this.fileService.cleanupUnused(body);
    }

    @MessagePattern("file/cleanup-unused", Transport.TCP)
    async cleanupUnusedTcp(data: CleanupUnusedDto) {
        return this.fileService.cleanupUnused(data);
    }
}


