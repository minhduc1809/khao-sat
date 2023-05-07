import { StrObjectId } from "@common/constant";
import { EntityDefinition } from "@common/constant/class/entity-definition";
import { IsYYYYMMDD } from "@common/decorator/validate.decorator";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { Auth } from "@module/auth/entities/auth.entity";
import { Table } from "@module/repository";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IsEnum, IsOptional, IsString } from "class-validator";
import { HydratedDocument } from "mongoose";
import { Gender, SystemRole } from "../common/constant";

@Schema({
    collection: Table.USER,
    timestamps: true,
})
export class User implements BaseEntity {
    @StrObjectId()
    _id: string;

    /**
     * Username
     * @example username
     */
    @IsString()
    @Prop({ required: true, unique: true })
    @EntityDefinition.field({ label: "Username", required: true })
    username: string;

    /**
     * Password
     * @example password
     */
    @IsString()
    @Prop({ required: true })
    @EntityDefinition.field({ label: "Password", required: true })
    password: string;

    @IsString()
    @Prop({ required: true })
    @EntityDefinition.field({ label: "Email", required: true })
    email: string;

    @IsString()
    @IsOptional()
    @Prop()
    @EntityDefinition.field({ label: "First name" })
    firstname?: string;

    @IsString()
    @IsOptional()
    @Prop()
    @EntityDefinition.field({ label: "Last name" })
    lastname?: string;

    @IsString()
    @IsOptional()
    @Prop()
    @EntityDefinition.field({ label: "Full name" })
    fullname?: string;

    @IsEnum(Gender)
    @IsOptional()
    @Prop({ type: String, enum: Object.values(Gender) })
    @EntityDefinition.field({ label: "Gender" })
    gender?: Gender;

    /**
     * Date of birth
     * @example 1999-12-31
     */
    @IsYYYYMMDD()
    @IsOptional()
    @Prop({ type: String, minlength: 10, maxlength: 10 })
    @EntityDefinition.field({ label: "Date of birth" })
    dob?: string;

    @IsEnum(SystemRole)
    @Prop({
        required: true,
        enum: Object.values(SystemRole),
    })
    @EntityDefinition.field({ label: "System role" })
    systemRole: SystemRole;
}

export type UserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);
