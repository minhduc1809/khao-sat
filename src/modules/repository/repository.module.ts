import MongooseModel from "@module/repository/mongo/mongoose-model";
import MongooseSchemaProvider from "@module/repository/mongo/mongoose-model-provider";
import { Global, Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { AuthModel } from "./sequelize/model/auth.model";
import { FileModel } from "./sequelize/model/file.model";
import { NotificationModel } from "./sequelize/model/notification.model";
import { OneSignalUserModel } from "./sequelize/model/one-signal-user.model";
import { SettingModel } from "./sequelize/model/setting.model";
import TopicModel from "./sequelize/model/topic.model";
import { UserTopicModel } from "./sequelize/model/user-topic.model";
import { UserModel } from "./sequelize/model/user.model";

@Global()
@Module({
    imports: [
        // MongooseModel,
        SequelizeModule.forFeature([
            UserModel,
            AuthModel,
            FileModel,
            NotificationModel,
            OneSignalUserModel,
            TopicModel,
            UserTopicModel,
            SettingModel,
        ]),
    ],
    providers: [
        // ...MongooseSchemaProvider
    ],
    exports: [
        // MongooseModel,
        // ...MongooseSchemaProvider,
        SequelizeModule,
    ],
})
export class RepositoryModule {}
