import { StrObjectId } from "@common/constant";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { Entity } from "@module/repository";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Allow } from "class-validator";
import mongoose from "mongoose";
import { IResult } from "ua-parser-js";

@Schema({ collection: Entity.AUDIT_LOG })
export class AuditLog implements BaseEntity {
    @StrObjectId()
    _id: string;

    @Allow()
    @Prop({ index: true })
    uId: string;

    @Allow()
    @Prop()
    uCode: string;

    @Allow()
    @Prop()
    uEmail: string;

    @Allow()
    @Prop()
    uName: string;

    @Allow()
    @Prop()
    requestType: string;

    @Allow()
    @Prop()
    action: string;

    @Allow()
    // @Prop()
    logResponse?: boolean;

    @Allow()
    @Prop()
    ip?: string;

    @Allow()
    @Prop({ type: mongoose.Schema.Types.Mixed })
    data?: unknown;

    @Allow()
    @Prop({ type: mongoose.Schema.Types.Mixed })
    query?: unknown;

    @Allow()
    @Prop({ type: mongoose.Schema.Types.Mixed })
    param?: unknown;

    @Allow()
    @Prop({ type: mongoose.Schema.Types.Mixed })
    ua?: IResult;

    @Allow()
    @Prop()
    userAgent?: string;

    @Allow()
    @Prop({ type: mongoose.Schema.Types.Mixed })
    response?: unknown;

    @Prop({ default: Date.now, index: true })
    createdAt?: Date;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
