import { ClientPlatform, StrObjectId } from "@common/constant";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { Configuration } from "@config/configuration";
import { Table } from "@module/repository";
import { Provider } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  getConnectionToken,
  getModelToken,
  Prop,
  Schema,
  SchemaFactory,
} from "@nestjs/mongoose";
import mongoose, { HydratedDocument } from "mongoose";

@Schema({
  collection: Table.AUTH,
  timestamps: true,
})
export class Auth implements BaseEntity {
  @StrObjectId()
  _id: string;

  @Prop()
  ip: string;

  @Prop({ type: String, enum: Object.values(ClientPlatform) })
  platform: ClientPlatform;

  @Prop({ type: mongoose.Schema.Types.Mixed })
  userAgent: any;

  @Prop()
  origin: string;

  @Prop({ index: true, ref: Table.USER })
  user: string;

  @Prop()
  jti?: string;

  @Prop()
  exp?: number;
}

export type AuthDocument = HydratedDocument<Auth>;

export const AuthModelProvider: Provider = {
  provide: getModelToken(Table.AUTH),
  useFactory: (
    configService: ConfigService<Configuration>,
    connection: mongoose.Connection,
  ) => {
    const schema = SchemaFactory.createForClass(Auth);
    const refreshExp = configService.get("jwt.refreshExp", { infer: true });
    schema.index({ createdAt: 1 }, { expireAfterSeconds: refreshExp });
    const model = connection.model(Table.AUTH, schema);
    return model;
  },
  inject: [ConfigService, getConnectionToken()],
};
