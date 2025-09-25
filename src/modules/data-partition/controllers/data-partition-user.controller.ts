import { BaseControllerFactory } from "@config/controller/base-controller-factory";
import { Body, Controller, Delete, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CleanSyncDpUserSessionDto } from "../dto/clean-sync-dp-user-session.dto";
import { DataPartitionUser } from "../entities/data-partition-user.entity";
import { DataPartitionUserService } from "../services/data-partition-user.service";

@Controller("data-partition/user")
@ApiTags("data-partition - user")
export class DataPartitionUserController extends BaseControllerFactory(
    DataPartitionUser,
    null,
    null,
    null,
) {
    constructor(
        private readonly dataPartitionUserService: DataPartitionUserService,
    ) {
        super(dataPartitionUserService);
    }

    @Post("sync-session/init")
    async initSyncSession() {
        return this.dataPartitionUserService.initSyncSession();
    }

    @Delete("sync-session/clean")
    async cleanSyncSession(@Body() dto: CleanSyncDpUserSessionDto) {
        return this.dataPartitionUserService.cleanSyncSession(dto);
    }
}
