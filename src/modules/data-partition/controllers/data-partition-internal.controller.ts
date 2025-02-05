import { GetOneQuery } from "@common/constant";
import { InternalController } from "@common/decorator/route.decorator";
import { QueryCondition } from "@module/repository/common/base-repository.interface";
import { MessagePattern, Transport } from "@nestjs/microservices";
import { DataPartitionUser } from "../entities/data-partition-user.entity";
import { DataPartitionUserService } from "../services/data-partition-user.service";

@InternalController("data-partition")
export class DataPartitionInternalController {
    constructor(
        private readonly dataPartitionUserService: DataPartitionUserService,
    ) {}

    @MessagePattern("data-partition-user/get-one", Transport.TCP)
    async getMe(data: {
        conditions: QueryCondition<DataPartitionUser>;
        query: GetOneQuery<DataPartitionUser>;
    }) {
        const { conditions, query } = data;
        return this.dataPartitionUserService.getOne(null, conditions, query);
    }
}
