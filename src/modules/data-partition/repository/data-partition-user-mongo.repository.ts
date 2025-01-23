import { Entity } from "@module/repository";
import { MongoRepository } from "@module/repository/mongo/mongo.repository";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { DataPartitionUser } from "../entities/data-partition-user.entity";
import { DataPartitionUserRepository } from "./data-partition-user-repository.interface";

export class DataPartitionUserMongoRepository
    extends MongoRepository<DataPartitionUser>
    implements DataPartitionUserRepository
{
    constructor(
        @InjectModel(Entity.DATA_PARTITION_USER)
        private readonly dataPartitionUserModel: Model<DataPartitionUser>,
    ) {
        super(dataPartitionUserModel);
    }
}
