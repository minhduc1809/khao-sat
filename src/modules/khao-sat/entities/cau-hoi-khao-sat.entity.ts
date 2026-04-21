import { ObjectID } from "@common/constant";
import {
    ThongTinNguoiTao,
    ThongTinNguoiTaoSchema,
} from "@module/ke-hoach-hoat-dong-nam/entities/thong-tin-nguoi-tao.entity";
import { Prop, raw, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Type } from "class-transformer";
import {
    IsBoolean,
    IsEnum,
    IsMongoId,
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

@Schema()
export class CauHoiKhaoSat {
    @Prop({ default: () => new ObjectID() })
    @IsOptional()
    @IsString()
    _id: string;
    o;
    @Prop({})
    @IsOptional()
    @IsString()
    cauHoiKhaoSatClo: string;

    @IsEnum(LoaiCauHoiKhaoSat)
    @Prop({
        required: true,
        type: String,
        enum: Object.values(LoaiCauHoiKhaoSat),
    })
    loai: LoaiCauHoiKhaoSat;

    @IsBoolean()
    @IsOptional()
    @Prop({ default: () => false })
    isLayTuDanhMuc: boolean;

    @IsString()
    @IsOptional()
    @Prop()
    idDmCauHoiKhaoSat: string;

    @IsBoolean()
    @IsOptional()
    @Prop({ required: true, default: () => false })
    batBuoc: boolean;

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
    @Prop({ type: ThongTinNguoiTaoSchema })
    thongTinNguoiTao?: ThongTinNguoiTao;

    @IsNumber()
    @IsOptional()
    @Prop({ default: () => 0 })
    diemMacDinh?: number;

    @IsBoolean()
    @IsOptional()
    @Prop()
    choPhepVuotKhung?: boolean;

    @IsMongoId()
    @Prop({ required: false })
    @IsOptional()
    phieuDiemId?: string;

    @IsOptional()
    @IsString({ each: true })
    @Prop(raw([{ type: String }]))
    cauHinhMinhChungId?: string[];

    // @IsString()
    // @Prop({ required: false })
    // @IsOptional()
    // cauHinhMinhChungId: string;

    // cauHinhMinhChung?: CauHinhMinhChungDocument;
    @IsNumber()
    @IsOptional()
    @Prop({ default: 0 })
    diem: number;

    @Prop()
    dataPartitionCode?: string;
}

export const CauHoiBieuMauSchema = SchemaFactory.createForClass(CauHoiKhaoSat);
