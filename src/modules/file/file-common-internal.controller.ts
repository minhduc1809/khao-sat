import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { ApiSecurity, ApiTags } from "@nestjs/swagger";
import { GwGuard } from "@common/guard/gw.guard";
import { FileService } from "./file.service";
import { InternalUpsertDto } from "./dto/internal-upsert.dto";

@Controller("file")
@ApiTags("[Internal] file")
@UseGuards(GwGuard)
@ApiSecurity("apiKey")
@ApiSecurity("gwApiKey")
export class FileCommonInternalController {
    constructor(private readonly fileService: FileService) {}

    @Post("internal")
    async upsertFromLink(@Body() body: InternalUpsertDto) {
        return this.fileService.internalUpsertFromLink(body);
    }
}


