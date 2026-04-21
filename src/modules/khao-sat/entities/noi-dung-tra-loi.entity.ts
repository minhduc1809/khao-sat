import { Prop, raw, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";

import {
    IsBoolean,
    IsNumber,
    IsOptional,
    IsString,
    MaxLength,
    ValidateNested,
} from "class-validator";
import { EXAMPLE_OBJECT_ID } from "../common/khao-sat.constant";
import { LuaChonBang, LuaChonBangSchema } from "./lua-chon-bang.entity";

@Schema()
export class NoiDungTraLoi {
    @IsString()
    @Prop({ required: true })
    @ApiProperty({ example: EXAMPLE_OBJECT_ID })
    idCauHoi: string;

    @IsString()
    @IsOptional()
    @Prop()
    textCauHoi?: string;

    @IsString({ each: true })
    @IsOptional()
    @Prop([String])
    @ApiProperty({ example: ["Answer text"] })
    listLuaChon?: string[];

    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => LuaChonBang)
    @Prop(raw([{ type: LuaChonBangSchema }]))
    listLuaChonBang?: LuaChonBang[];

    @IsNumber()
    @IsOptional()
    @Prop()
    luaChonTuyenTinh?: number;

    @IsString()
    @IsOptional()
    @MaxLength(500)
    @Prop({ maxlength: 500 })
    traLoiText?: string;

    @IsString()
    @IsOptional()
    @MaxLength(500)
    @Prop({ maxlength: 500 })
    traLoiKhac?: string;

    @IsString({ each: true })
    @IsOptional()
    @Prop([String])
    listUrlFile?: string[];

    @IsBoolean()
    @IsOptional()
    @Prop()
    correct: boolean;

    @IsNumber()
    @IsOptional()
    @Prop()
    diem?: number;
}

export const NoiDungTraLoiSchema = SchemaFactory.createForClass(NoiDungTraLoi);
