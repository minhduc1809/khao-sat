import { StrObjectId } from "@common/constant";
import { IncrementName } from "@module/increment/common/constant";
import { Increment } from "@module/increment/entities/increment.entity";
import { Entity } from "@module/repository";
import { Column, DataType, Model, Table } from "sequelize-typescript";

@Table({
    tableName: Entity.INCREMENT,
})
export class IncrementModel extends Model<Increment> implements Increment {
    @StrObjectId()
    _id: string;

    @Column({ type: DataType.ENUM(...Object.values(IncrementName)) })
    name: IncrementName;

    @Column
    count: number;
}
