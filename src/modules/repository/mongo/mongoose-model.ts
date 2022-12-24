import { OneSignalUserSchema } from "@common/entities/one-signal-user.entity";
import { UserSchema } from "@common/entities/user.entity";
import { MongooseModule } from "@nestjs/mongoose";
import { Schema } from "mongoose";

const SCHEMA_LIST: Schema[] = [UserSchema, OneSignalUserSchema];

const MongooseModel = MongooseModule.forFeature(
  SCHEMA_LIST.map((schema) => ({ name: schema.get("collection"), schema })),
);

export default MongooseModel;
