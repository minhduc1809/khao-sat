import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { IsString } from "class-validator";
import { EXAMPLE_OBJECT_ID } from "../common/khao-sat.constant";

@Schema()
export class LuaChonBang {
    @IsString()
    @Prop()
    @ApiProperty({ example: EXAMPLE_OBJECT_ID })
    idCot: string;

    @Prop()
    @ApiProperty({ example: "Column text" })
    textCot?: string;

    @IsString()
    @Prop()
    @ApiProperty({ example: EXAMPLE_OBJECT_ID })
    idHang: string;

    @Prop()
    @ApiProperty({ example: "Row text" })
    textHang?: string;
}

export const LuaChonBangSchema = SchemaFactory.createForClass(LuaChonBang);
