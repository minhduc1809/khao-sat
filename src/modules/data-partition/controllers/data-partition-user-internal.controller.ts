import { InternalController } from "@common/decorator/route.decorator";
import { Body, Post } from "@nestjs/common";
import { SyncDpUserBulkDto } from "../dto/sync-dp-user-bulk.dto";
import { DataPartitionUserService } from "../services/data-partition-user.service";

@InternalController("data-partition-user")
export class DataPartitionUserInternalController {
    constructor(
        private readonly dataPartitionUserService: DataPartitionUserService,
    ) {}

    @Post("sync/bulk")
    async syncBulk(@Body() dto: SyncDpUserBulkDto) {
        return this.dataPartitionUserService.syncBulk(dto);
    }
}
