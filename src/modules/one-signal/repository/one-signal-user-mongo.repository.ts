import {
  OneSignalUser,
  OneSignalUserDocument,
} from "@common/entities/one-signal-user.entity";
import { OneSignalUserRepository } from "@module/one-signal/repository/one-signal-user-repository.interface";
import { Table } from "@module/repository";
import { MongoRepository } from "@module/repository/mongo/mongo.repository";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

export class OneSignalUserMongoRepository
  extends MongoRepository<OneSignalUser>
  implements OneSignalUserRepository
{
  constructor(
    @InjectModel(Table.ONE_SIGNAL_USER)
    private readonly oneSignalUserModel: Model<OneSignalUserDocument>,
  ) {
    super(oneSignalUserModel);
  }
}
