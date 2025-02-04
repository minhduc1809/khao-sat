import { DataPartitionUserModel } from "@module/repository/sequelize/model/data-partition-user.model";
import { SqlRepository } from "@module/repository/sequelize/sql.repository";
import { InjectModel } from "@nestjs/sequelize";
import { DataPartitionUser } from "../entities/data-partition-user.entity";
import { DataPartitionUserRepository } from "./data-partition-user-repository.interface";

export class DataPartitionUserSqlRepository
    extends SqlRepository<DataPartitionUser>
    implements DataPartitionUserRepository
{
    constructor(
        @InjectModel(DataPartitionUserModel)
        private readonly dataPartitionModel: typeof DataPartitionUserModel,
    ) {
        super(dataPartitionModel);
    }
}
