import MongooseModel from "@module/repository/mongo/mongoose-model";
import MongooseSchemaProvider from "@module/repository/mongo/mongoose-model-provider";
import { Global, Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { UserModel } from "./sequelize/model/user.model";

@Global()
@Module({
    imports: [MongooseModel, SequelizeModule.forFeature([UserModel])],
    providers: [...MongooseSchemaProvider],
    exports: [MongooseModel, ...MongooseSchemaProvider, SequelizeModule],
})
export class RepositoryModule {}
