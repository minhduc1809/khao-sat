import { Entity } from "@module/repository";
import { RepositoryProvider } from "@module/repository/common/repository";
import { Global, Module } from "@nestjs/common";
import { DataPartitionUserService } from "./data-partition-user.service";
import { DataPartitionController } from "./data-partition.controller";
import { DataPartitionService } from "./data-partition.service";
import { DataPartitionMongoRepository } from "./repository/data-partition-mongo.repository";

@Global()
@Module({
    providers: [
        DataPartitionService,
        DataPartitionUserService,
        RepositoryProvider(Entity.DATA_PARTITION, DataPartitionMongoRepository),
        RepositoryProvider(
            Entity.DATA_PARTITION_USER,
            DataPartitionMongoRepository,
        ),
    ],
    controllers: [DataPartitionController],
    exports: [DataPartitionService, DataPartitionUserService],
})
export class DataPartitionModule {}
