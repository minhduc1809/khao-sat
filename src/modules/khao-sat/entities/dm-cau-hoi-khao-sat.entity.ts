import { StrObjectId } from "@common/constant";
import { BaseEntity } from "@common/interface/base-entity.interface";
import {
    ThongTinNguoiTao,
    ThongTinNguoiTaoSchema,
} from "@module/ke-hoach-hoat-dong-nam/entities/thong-tin-nguoi-tao.entity";
import { Entity } from "@module/repository";
import { Prop, raw, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Type } from "class-transformer";
import {
    IsBoolean,
    IsEnum,
    IsNumber,
    IsOptional,
    IsString,
    ValidateNested,
} from "class-validator";
import { LoaiCauHoiKhaoSat } from "../common/khao-sat.constant";
import {
    LuaChonKhaoSat,
    LuaChonKhaoSatSchema,
} from "./lua-chon-khao-sat.entity";

@Schema({
    collection: Entity.DM_CAU_HOI_KHAO_SAT,
})
export class DmCauHoiKhaoSat implements BaseEntity {
    @StrObjectId()
    _id: string;

    @IsEnum(LoaiCauHoiKhaoSat)
    @Prop({
        required: true,
        type: String,
        enum: Object.values(LoaiCauHoiKhaoSat),
    })
    loai: LoaiCauHoiKhaoSat;

    @IsString()
    @Prop({ required: true })
    noiDungCauHoi: string;

    @IsBoolean()
    @IsOptional()
    @Prop({ default: () => false })
    cauTraLoiKhac: boolean;

    @ValidateNested({ each: true })
    @Type(() => LuaChonKhaoSat)
    @Prop(raw([{ type: LuaChonKhaoSatSchema }]))
    @IsOptional()
    luaChon?: LuaChonKhaoSat[];

    @ValidateNested({ each: true })
    @Type(() => LuaChonKhaoSat)
    @Prop(raw([{ type: LuaChonKhaoSatSchema }]))
    @IsOptional()
    luaChonCot?: LuaChonKhaoSat[];

    @ValidateNested({ each: true })
    @Type(() => LuaChonKhaoSat)
    @Prop(raw([{ type: LuaChonKhaoSatSchema }]))
    @IsOptional()
    luaChonHang?: LuaChonKhaoSat[];

    @IsNumber()
    @IsOptional()
    @Prop()
    gioiHanDuoiTuyenTinh?: number;

    @IsNumber()
    @IsOptional()
    @Prop()
    gioiHanTrenTuyenTinh?: number;

    @ValidateNested()
    @Type(() => ThongTinNguoiTao)
    @IsOptional()
    @Prop(raw({ type: ThongTinNguoiTaoSchema }))
    thongTinNguoiTao?: ThongTinNguoiTao;
}

export const DmCauHoiKhaoSatSchema =
    SchemaFactory.createForClass(DmCauHoiKhaoSat);
