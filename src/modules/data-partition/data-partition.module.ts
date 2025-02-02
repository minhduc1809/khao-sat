import { Entity } from "@module/repository";
import { RepositoryProvider } from "@module/repository/common/repository";
import { MongoTransaction } from "@module/repository/mongo/mongo.transaction";
import { SqlTransaction } from "@module/repository/sequelize/sql.transaction";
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
        MongoTransaction,
        SqlTransaction,
    ],
    controllers: [DataPartitionController],
    exports: [
        DataPartitionService,
        DataPartitionUserService,
        MongoTransaction,
        SqlTransaction,
    ],
})
export class DataPartitionModule {}
