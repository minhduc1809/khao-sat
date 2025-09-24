import { Body, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { InternalController } from "@common/decorator/route.decorator";
import { FileService } from "./file.service";
import { InternalUpsertDto } from "./dto/internal-upsert.dto";
import { MigrateDataToCommonDto } from "./dto/migrate-data-to-common.dto";
import { CleanupUnusedDto } from "./dto/cleanup-unused.dto";

@InternalController("file")
@ApiTags("[Internal] file")
export class FileInternalController {
    constructor(private readonly fileService: FileService) {}

    @Post("upsert")
    async upsertFromLink(@Body() body: InternalUpsertDto) {
        return this.fileService.internalUpsertFromLink(body);
    }

    @Post("migrate-data")
    async migrateDataToCommon(@Body() body: MigrateDataToCommonDto) {
        return this.fileService.migrateDataToCommon(body);
    }

    @Post("cleanup-unused")
    async cleanupUnused(@Body() body: CleanupUnusedDto) {
        return this.fileService.cleanupUnused(body);
    }
}


