import { StrObjectId } from "@common/constant";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { Table } from "@module/repository";
import { Prop, Schema } from "@nestjs/mongoose";
import mongoose, { HydratedDocument } from "mongoose";
import { ClientPlatform } from "../common/constant";
import { EntityDefinition } from "@common/constant/class/entity-definition";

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
    @EntityDefinition.field({ label: "Client platform" })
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
