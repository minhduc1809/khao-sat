import { BaseEntity } from "@common/interface/base-entity.interface";
import { Model, ModelCtor } from "sequelize-typescript";
import { AuthModel } from "../model/auth.model";
import { FileModel } from "../model/file.model";
import { NotificationModel } from "../model/notification.model";
import { OneSignalUserModel } from "../model/one-signal-user.model";
import { SettingModel } from "../model/setting.model";
import TopicModel from "../model/topic.model";
import { UserTopicModel } from "../model/user-topic.model";
import { UserModel } from "../model/user.model";

export const SequelizeModel: ModelCtor<Model<BaseEntity>>[] = [
    UserModel,
    AuthModel,
    FileModel,
    NotificationModel,
    OneSignalUserModel,
    TopicModel,
    UserTopicModel,
    SettingModel,
];
