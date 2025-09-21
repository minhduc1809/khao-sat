import { DATA_PARTITION_FIELD } from "@module/data-partition/common/constant";
import { HamSinhMaModel } from "@module/quy-tac-ma/models/ham-sinh-ma.model";
import { QuyTacMaModel } from "@module/quy-tac-ma/models/quy-tac-ma.model";
import { DataTypes, Op } from "sequelize";
import { Model, ModelCtor } from "sequelize-typescript";
import { AuditLogModel } from "../model/audit-log.model";
import { AuthModel } from "../model/auth.model";
import { DataPartitionUserModel } from "../model/data-partition-user.model";
import { DataPartitionModel } from "../model/data-partition.model";
import { FileModel } from "../model/file.model";
import { IncrementModel } from "../model/increment.model";
import { NotificationModel } from "../model/notification.model";
import { OneSignalUserModel } from "../model/one-signal-user.model";
import { SettingModel } from "../model/setting.model";
import TopicModel from "../model/topic.model";
import { UserTopicModel } from "../model/user-topic.model";
import { UserModel } from "../model/user.model";

export const SequelizeModel: ModelCtor<Model>[] = [
    UserModel,
    AuthModel,
    FileModel,
    NotificationModel,
    OneSignalUserModel,
    TopicModel,
    UserTopicModel,
    SettingModel,
    IncrementModel,
    QuyTacMaModel,
    HamSinhMaModel,
    AuditLogModel,
    DataPartitionModel,
    DataPartitionUserModel,
];

SequelizeModel.forEach((model) => {
    const originalInit = model.init;
    model.addHook("beforeDefine", (attributes, options) => {
        attributes.dataPartitionCode = {
            type: DataTypes.STRING,
            allowNull: true,
        };
        Object.assign(options, {
            indexes: [
                ...(options.indexes || []),
                {
                    fields: [DATA_PARTITION_FIELD],
                    where: { [DATA_PARTITION_FIELD]: { [Op.not]: null } },
                },
            ],
        });
    });
});
