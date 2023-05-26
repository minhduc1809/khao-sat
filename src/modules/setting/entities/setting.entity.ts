import { StrObjectId } from "@common/constant";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { Entity } from "@module/repository";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IsString } from "class-validator";
import mongoose from "mongoose";

@Schema({ collection: Entity.SETTING, timestamps: true })
export class Setting implements BaseEntity {
    @StrObjectId()
    _id: string;

    @IsString()
    @Prop({ required: true, unique: true })
    key: string;

    @IsString()
    @Prop({ required: true, type: mongoose.Schema.Types.Mixed })
    value: Record<string, any>;
}

export type SettingDocument = mongoose.HydratedDocument<Setting>;
export const SettingSchema = SchemaFactory.createForClass(Setting);
