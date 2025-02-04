import { BaseService } from "@config/service/base.service";
import { Entity } from "@module/repository";
import { InjectRepository } from "@module/repository/common/repository";
import { Injectable } from "@nestjs/common";
import { DataPartitionUser } from "../entities/data-partition-user.entity";
import { DataPartitionUserRepository } from "../repository/data-partition-user-repository.interface";

@Injectable()
export class DataPartitionUserService extends BaseService<
    DataPartitionUser,
    DataPartitionUserRepository
> {
    constructor(
        @InjectRepository(Entity.DATA_PARTITION_USER)
        private readonly dataPartitionUserRepository: DataPartitionUserRepository,
    ) {
        super(dataPartitionUserRepository);
    }
}
