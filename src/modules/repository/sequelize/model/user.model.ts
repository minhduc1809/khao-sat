import { StrObjectId } from "@common/constant";
import { Entity } from "@module/repository";
import { Gender, SystemRole } from "@module/user/common/constant";
import { User } from "@module/user/entities/user.entity";
import { Column, DataType, Model, Table } from "sequelize-typescript";

@Table({ tableName: Entity.USER })
export class UserModel extends Model implements User {
    @StrObjectId()
    _id: string;

    @Column({ allowNull: false, unique: true, comment: "Username" })
    username: string;

    @Column({ allowNull: true, comment: "Password" })
    password?: string;

    @Column({ allowNull: false, comment: "Email" })
    email: string;

    @Column({ comment: "First name" })
    firstname?: string;

    @Column({ comment: "Last name" })
    lastname?: string;

    @Column({ comment: "Full name" })
    fullname?: string;

    @Column({
        type: DataType.ENUM(...Object.values(Gender)),
        comment: "Gender",
    })
    gender?: Gender;

    @Column({ comment: "Date of birth" })
    dob?: string;

    @Column
    ssoId?: string;

    @Column({
        type: DataType.ENUM(...Object.values(SystemRole)),
        comment: "System role",
    })
    systemRole: SystemRole;
}
