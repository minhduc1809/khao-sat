import { AuditLogSchema } from "@module/audit-log/entities/audit-log.entity";
import { DataPartitionUserSchema } from "@module/data-partition/entities/data-partition-user.entity";
import { DataPartitionSchema } from "@module/data-partition/entities/data-partition.entity";
import { FileSchema } from "@module/file/entities/file.entity";
import { ImportSessionSchema } from "@module/import-session/entities/import-session.entity";
import { IncrementSchema } from "@module/increment/entities/increment.entity";
import { CauTraLoiKhaoSatSchema } from "@module/khao-sat/entities/cau-tra-loi-khao-sat.entity";
import { DmCauHoiKhaoSatSchema } from "@module/khao-sat/entities/dm-cau-hoi-khao-sat.entity";
import { KhaoSatSchema } from "@module/khao-sat/entities/khao-sat.entity";
import { ThongTinKhaiBaoKhaoSatSchema } from "@module/khao-sat/entities/thong-tin-khai-bao-khao-sat.entity";
import { NotificationSchema } from "@module/notification/entities/notification.entity";
import { OneSignalUserSchema } from "@module/one-signal/entities/one-signal-user.entity";
import { HamSinhMaSchema } from "@module/quy-tac-ma/entities/ham-sinh-ma.entity";
import { QuyTacMaSchema } from "@module/quy-tac-ma/entities/quy-tac-ma.entity";
import { SettingSchema } from "@module/setting/entities/setting.entity";
import { TopicSchema } from "@module/topic/entities/topic.entity";
import { UserTopicSchema } from "@module/topic/entities/user-topic.entity";
import { UserSchema } from "@module/user/entities/user.entity";
import { MongooseModule } from "@nestjs/mongoose";
import { Schema } from "mongoose";

const SCHEMA_LIST: Schema[] = [
    UserSchema,
    OneSignalUserSchema,
    NotificationSchema,
    TopicSchema,
    UserTopicSchema,
    FileSchema,
    SettingSchema,
    IncrementSchema,
    ImportSessionSchema,
    KhaoSatSchema,
    CauTraLoiKhaoSatSchema,
    DmCauHoiKhaoSatSchema,
    ThongTinKhaiBaoKhaoSatSchema,
    AuditLogSchema,
    HamSinhMaSchema,
    QuyTacMaSchema,
    DataPartitionSchema,
    DataPartitionUserSchema,
];

SCHEMA_LIST.forEach((schema) => {
    schema.add({
        dataPartitionCode: {
            type: String,
            index: true,
            sparse: true,
        },
    });
});

const MongooseModel = MongooseModule.forFeature(
    SCHEMA_LIST.map((schema) => ({ name: schema.get("collection"), schema })),
);

export default MongooseModel;
