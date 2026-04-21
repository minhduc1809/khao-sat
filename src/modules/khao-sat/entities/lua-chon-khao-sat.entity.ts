import { ObjectID } from "@common/constant";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IsBoolean, IsOptional, IsString } from "class-validator";
@Schema()
export class LuaChonKhaoSat {
    // @IsOptional()
    // @IsString()
    @Prop({ default: () => new ObjectID() })
    _id: string;

    @IsString()
    @Prop({ required: true })
    noiDung: string;

    @IsBoolean()
    @IsOptional()
    @Prop()
    dung?: boolean;
}

export const LuaChonKhaoSatSchema =
    SchemaFactory.createForClass(LuaChonKhaoSat);
