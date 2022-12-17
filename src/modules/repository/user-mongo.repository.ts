import { User } from "@common/entities/user.entity";
import { UserDocument } from "@common/mongo/document";
import { createUserPassword } from "@constant/user";
import { Table } from "@config/repository";
import { MongoRepository } from "@config/repository/mongo/mongo.repository";
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { UserRepository } from "@module/repository/user-repository.interface";
import { CreateUserDto } from "@module/user/dto/create-user.dto";

@Injectable()
export class UserMongoRepository
  extends MongoRepository<User>
  implements UserRepository
{
  constructor(
    @InjectModel(Table.USER) private readonly userModel: Model<UserDocument>,
  ) {
    super(userModel);
  }

  async create(document: CreateUserDto): Promise<User> {
    document.password = await createUserPassword(document.password);
    return this.userModel.create(document);
  }

  getMe(user: User): Promise<User> {
    return this.userModel.findOne({ username: user.username }).exec();
  }
}
