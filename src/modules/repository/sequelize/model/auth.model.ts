import { StrObjectId } from "@common/constant";
import { ClientPlatform } from "@module/auth/common/constant";
import { Auth } from "@module/auth/entities/auth.entity";
import { Entity } from "@module/repository";
import { Column, DataType, Model, Table } from "sequelize-typescript";

@Table({ tableName: Entity.AUTH })
export class AuthModel extends Model implements Auth {
    @StrObjectId()
    _id: string;

    @Column
    ip: string;

    @Column({ type: DataType.ENUM(...Object.values(ClientPlatform)) })
    platform: ClientPlatform;

    @Column({ type: DataType.JSON })
    userAgent: Record<string, unknown>;

    @Column
    origin: string;

    @Column
    user: string;

    @Column
    jti?: string;

    @Column
    exp?: number;
}
