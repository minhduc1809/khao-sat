import { IsYYYYMMDD } from "@common/decorator/validate.decorator";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { Table } from "@config/repository";
import { ObjectID } from "@constant/mongo";
import { Gender } from "@constant/user";
import { Prop, Schema } from "@nestjs/mongoose";
import { IsEnum, IsOptional, IsString } from "class-validator";

@Schema({
  collection: Table.USER,
  timestamps: true,
})
export class User implements BaseEntity {
  @IsString()
  @Prop({ type: String, default: () => new ObjectID().toString() })
  _id: string;

  @IsString()
  @Prop({ required: true, unique: true })
  username: string;

  @IsString()
  @Prop({ required: true })
  password: string;

  @IsString()
  @Prop({ required: true })
  email: string;

  @IsString()
  @IsOptional()
  @Prop()
  firstname?: string;

  @IsString()
  @IsOptional()
  @Prop()
  lastname?: string;

  @IsString()
  @IsOptional()
  @Prop()
  fullname?: string;

  @IsEnum(Gender)
  @IsOptional()
  @Prop({ type: String, enum: Object.values(Gender) })
  gender?: Gender;

  @IsYYYYMMDD()
  @IsOptional()
  @Prop({ type: String, minlength: 10, maxlength: 10 })
  dob?: string;
}
