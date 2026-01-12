import { Entity } from "@module/repository";
import {
    Table,
    Model,
    Column,
    DataType,
    CreatedAt,
} from "sequelize-typescript";
import { StrObjectId } from "@common/constant";
import { Testi18N } from "@module/testi-18-n/entities/testi-18-n.entity";

@Table({ tableName: Entity.TESTI_18_N })
export class Testi18NModel extends Model implements Testi18N {
    @StrObjectId()
    _id: string;

    @Column({ type: DataType.STRING, allowNull: false })
    name: string;

    @Column({ type: DataType.STRING, allowNull: false })
    code: string;

    @Column({ type: DataType.STRING, allowNull: true })
    description: string;

    @Column({ type: DataType.STRING, allowNull: true })
    status: string;

    @CreatedAt
    createdAt: Date;
}
