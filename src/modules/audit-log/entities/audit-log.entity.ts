import { StrObjectId } from "@common/constant";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { Entity } from "@module/repository";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose from "mongoose";
import { IResult } from "ua-parser-js";

@Schema({ collection: Entity.AUDIT_LOG })
export class AuditLog implements BaseEntity {
    @StrObjectId()
    _id: string;

    @Prop({ index: true })
    uId: string;

    @Prop()
    uCode: string;

    @Prop()
    uEmail: string;

    @Prop()
    uName: string;

    @Prop()
    requestType: string;

    @Prop()
    action: string;

    @Prop()
    ip?: string;

    @Prop({ type: mongoose.Schema.Types.Mixed })
    data?: unknown;

    @Prop({ type: mongoose.Schema.Types.Mixed })
    query?: unknown;

    @Prop({ type: mongoose.Schema.Types.Mixed })
    param?: unknown;

    @Prop({ type: mongoose.Schema.Types.Mixed })
    ua?: IResult;

    @Prop({ default: Date.now, index: true })
    createdAt?: Date;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
