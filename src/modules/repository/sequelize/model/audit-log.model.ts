import { StrObjectId } from "@common/constant";
import { AuditLog } from "@module/audit-log/entities/audit-log.entity";
import { Entity } from "@module/repository";
import { Column, DataType, Model, Table } from "sequelize-typescript";
import { IResult } from "ua-parser-js";

@Table({ tableName: Entity.AUDIT_LOG, indexes: [{ fields: ["createdAt"] }] })
export class AuditLogModel extends Model implements AuditLog {
    @StrObjectId()
    _id: string;

    @Column
    uId: string;

    @Column
    uCode: string;

    @Column
    uEmail: string;

    @Column
    uName: string;

    @Column
    requestType: string;

    @Column
    action: string;

    @Column
    ip?: string;

    @Column({ type: DataType.JSONB })
    data?: unknown;

    @Column({ type: DataType.JSONB })
    query?: unknown;

    @Column({ type: DataType.JSONB })
    param?: unknown;

    @Column({ type: DataType.JSONB })
    ua?: IResult;

    @Column({ type: DataType.TEXT })
    userAgent?: string;

    @Column({ type: DataType.JSONB })
    response?: unknown;

    @Column
    createdAt?: Date;
}
