import { StrObjectId } from "@common/constant";
import { File } from "@module/file/entities/file.entity";
import { Entity } from "@module/repository";
import { Column, Model, Table } from "sequelize-typescript";

@Table({ tableName: Entity.FILE })
export class FileModel extends Model implements File {
    @StrObjectId()
    _id: string;

    @Column({ allowNull: false })
    name: string;

    @Column
    description?: string;

    @Column({ allowNull: false })
    author: string;

    @Column({ allowNull: false })
    authorName: string;

    @Column({ allowNull: false })
    mimetype: string;
}
