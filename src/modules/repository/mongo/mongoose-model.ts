import { FileSchema } from "@common/entities/file.entity";
import { NotificationSchema } from "@common/entities/notification.entity";
import { OneSignalUserSchema } from "@common/entities/one-signal-user.entity";
import { TopicSchema } from "@common/entities/topic.entity";
import { UserTopicSchema } from "@common/entities/user-topic.entity";
import { UserSchema } from "@common/entities/user.entity";
import { MongooseModule } from "@nestjs/mongoose";
import { Schema } from "mongoose";

const SCHEMA_LIST: Schema[] = [
    UserSchema,
    OneSignalUserSchema,
    NotificationSchema,
    TopicSchema,
    UserTopicSchema,
    FileSchema,
];

const MongooseModel = MongooseModule.forFeature(
    SCHEMA_LIST.map((schema) => ({ name: schema.get("collection"), schema })),
);

export default MongooseModel;
