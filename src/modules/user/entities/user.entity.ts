import { StrObjectId } from "@common/constant";
import { IsYYYYMMDD } from "@common/decorator/validate.decorator";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { Entity } from "@module/repository";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IsEnum, IsOptional, IsString } from "class-validator";
import { HydratedDocument } from "mongoose";
import { Gender, SystemRole } from "../common/constant";

@Schema({
    collection: Entity.USER,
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
    @Prop({ required: true, unique: true, lowercase: true, alias: "Username" })
    username: string;

    /**
     * Password
     * @example password
     */
    @IsString()
    @IsOptional()
    @Prop({ required: false, alias: "Password" })
    password?: string;

    @IsString()
    @IsOptional()
    @Prop({ unique: true, sparse: true })
    ssoId?: string;

    @IsString()
    @IsOptional()
    @Prop({ lowercase: true, alias: "Email" })
    email?: string;

    @IsString()
    @IsOptional()
    @Prop({ alias: "First name" })
    firstname?: string;

    @IsString()
    @IsOptional()
    @Prop({ alias: "First name" })
    lastname?: string;

    @IsString()
    @IsOptional()
    @Prop({ alias: "Last name" })
    fullname?: string;

    @IsEnum(Gender)
    @IsOptional()
    @Prop({ type: String, enum: Object.values(Gender), alias: "Gender" })
    gender?: Gender;

    /**
     * Date of birth
     * @example 1999-12-31
     */
    @IsYYYYMMDD()
    @IsOptional()
    @Prop({ type: String, minlength: 10, maxlength: 10 })
    dob?: string;

    @IsEnum(SystemRole)
    @Prop({
        required: true,
        enum: Object.values(SystemRole),
        alias: "System role",
    })
    systemRole: SystemRole;
}

export type UserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);
