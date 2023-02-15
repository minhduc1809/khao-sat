import { User } from "@common/entities/user.entity";
import { Table } from "@module/repository";
import { MongoRepository } from "@module/repository/mongo/mongo.repository";
import { UserRepository } from "@module/user/repository/user-repository.interface";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

export class UserMongoRepository
    extends MongoRepository<User>
    implements UserRepository
{
    constructor(
        @InjectModel(Table.USER) private readonly userModel: Model<User>,
    ) {
        super(userModel);
    }

    getMe(user: User): Promise<User> {
        return this.userModel.findOne({ username: user.username }).exec();
    }
}
