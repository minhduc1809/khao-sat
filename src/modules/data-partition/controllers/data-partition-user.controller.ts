import { ApiGet, ApiListResponse } from "@common/decorator/api.decorator";
import { ReqUser } from "@common/decorator/auth.decorator";
import { BaseControllerFactory } from "@config/controller/base-controller-factory";
import { User } from "@module/user/entities/user.entity";
import { Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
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

    @Get("many/me")
    @ApiGet({ mode: "many" })
    @ApiListResponse(DataPartitionUser)
    async getManyMe(@ReqUser() user: User) {
        return this.dataPartitionUserService.getManyMe(user);
    }
}
