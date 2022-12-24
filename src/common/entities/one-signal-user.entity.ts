import { StrObjectId } from "@common/constant";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { Table } from "@module/repository";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IsString } from "class-validator";
import { HydratedDocument } from "mongoose";

@Schema({
  collection: Table.ONE_SIGNAL_USER,
  timestamps: { createdAt: true, updatedAt: false },
})
export class OneSignalUser implements BaseEntity {
  @StrObjectId()
  _id: string;

  @IsString()
  @Prop({ required: true })
  playerId: string;

  @Prop({ ref: Table.USER, required: true })
  user: string;

  @Prop()
  expireAt?: Date;
}

export type OneSignalUserDocument = HydratedDocument<OneSignalUser>;
export const OneSignalUserSchema = SchemaFactory.createForClass(OneSignalUser);
