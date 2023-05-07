import { StrObjectId } from "@common/constant";
import { EntityDefinition } from "@common/constant/class/entity-definition";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { Entity } from "@module/repository";
import { Prop, Schema } from "@nestjs/mongoose";
import mongoose, { HydratedDocument } from "mongoose";
import { ClientPlatform } from "../common/constant";

@Schema({
    collection: Entity.AUTH,
    timestamps: true,
})
export class Auth implements BaseEntity {
    @StrObjectId()
    _id: string;

    @Prop()
    @EntityDefinition.field({ label: "IP" })
    ip: string;

    @Prop({ type: String, enum: Object.values(ClientPlatform) })
    @EntityDefinition.field({ label: "Client platform" })
    platform: ClientPlatform;

    @Prop({ type: mongoose.Schema.Types.Mixed })
    @EntityDefinition.field({ label: "User agent" })
    userAgent: any;

    @Prop()
    @EntityDefinition.field({ label: "Origin" })
    origin: string;

    @Prop({ index: true, ref: Entity.USER })
    @EntityDefinition.field({ label: "User ID" })
    user: string;

    @Prop()
    @EntityDefinition.field({ label: "jti" })
    jti?: string;

    @Prop()
    @EntityDefinition.field({ label: "Expires at" })
    exp?: number;
}

export type AuthDocument = HydratedDocument<Auth>;
