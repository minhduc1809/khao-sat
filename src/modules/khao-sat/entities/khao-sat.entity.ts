import { StrObjectId } from "@common/constant";
import { BaseEntity } from "@common/interface/base-entity.interface";
import {
    ThongTinNguoiTao,
    ThongTinNguoiTaoSchema,
} from "@module/ke-hoach-hoat-dong-nam/entities/thong-tin-nguoi-tao.entity";
import { Entity } from "@module/repository";
import { SystemRole } from "@module/user/common/constant";
import { Prop, raw, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
    IsBoolean,
    IsDateString,
    IsEnum,
    IsNumber,
    IsOptional,
    IsString,
    ValidateNested,
} from "class-validator";
import * as mongoose from "mongoose";
import {
    ELoaiDoiTuongKhaoSat,
    LoaiDonViKhaoSat,
    LoaiKhaoSat,
} from "../common/khao-sat.constant";
import { KhoiKhaoSat, KhoiKhaoSatSchema } from "./khoi-khao-sat.entity";

@Schema({ timestamps: true, collection: Entity.KHAO_SAT })
export class KhaoSat implements BaseEntity {
    @StrObjectId()
    _id: string;
    createdAt?: Date;
    updatedAt?: Date;

    @IsString()
    @IsOptional()
    @Prop()
    khaoSatChaId?: string;

    @IsString()
    @IsOptional()
    @Prop()
    levelId?: string;

    @IsString()
    @IsOptional()
    @Prop()
    levelName?: string;

    @IsEnum(LoaiKhaoSat)
    @Prop({ required: true, type: String, enum: Object.values(LoaiKhaoSat) })
    loai: LoaiKhaoSat;

    @IsString()
    @Prop({ required: true, unique: true })
    tieuDe: string;

    @IsString()
    @IsOptional()
    @Prop()
    moTa?: string;

    @IsDateString()
    @IsOptional()
    @Prop()
    thoiGianBatDau?: Date;

    @IsDateString()
    @IsOptional()
    @Prop()
    thoiGianKetThuc?: Date;

    @IsBoolean()
    @IsOptional()
    @Prop({ default: () => false })
    kichHoat: boolean;

    @IsNumber()
    @IsOptional()
    @Prop()
    soPhutThucHien?: number;

    @IsNumber()
    @IsOptional()
    @Prop({ default: () => 1 })
    soLuotTraLoiToiDa?: number;

    @ValidateNested({ each: true })
    @Type(() => KhoiKhaoSat)
    @Prop(raw([{ type: KhoiKhaoSatSchema }]))
    danhSachKhoi: KhoiKhaoSat[];

    @IsBoolean()
    @IsOptional()
    @Prop({ default: () => false })
    coCamKet?: boolean;

    @IsString()
    @IsOptional()
    @Prop()
    noiDungCamKet?: string;

    @Prop()
    @IsEnum(ELoaiDoiTuongKhaoSat, { each: true })
    @IsOptional()
    loaiDoiTuongSuDung?: ELoaiDoiTuongKhaoSat[];

    @IsString({ each: true })
    @ApiProperty({ type: [String], enum: Object.assign(SystemRole) })
    @Prop({ type: [String], default: [] })
    @IsOptional()
    danhSachVaiTro?: string[];

    @IsOptional()
    @IsString({ each: true })
    @Prop(raw([{ type: String }]))
    danhSachLopTinChi?: string[];

    @IsOptional()
    @IsString({ each: true })
    @Prop(raw([{ type: String }]))
    danhSachLopHanhChinh?: string[];

    @IsOptional()
    @IsString({ each: true })
    @Prop(raw([{ type: String }]))
    danhSachNguoiDung?: string[];

    @IsOptional()
    @IsString({ each: true })
    @Prop(raw([{ type: String }]))
    danhSachDonVi?: string[];

    @IsOptional()
    @IsString({ each: true })
    @Prop(raw([{ type: String }]))
    danhSachKhoaHoc?: string[];

    @IsOptional()
    @IsString({ each: true })
    @Prop(raw([{ type: String }]))
    danhSachNganhHoc?: string[];

    @IsString()
    @IsOptional()
    @Prop()
    maHocPhanHocKy?: string;

    @IsEnum(LoaiDonViKhaoSat)
    @IsOptional()
    @Prop({ enum: Object.values(LoaiDonViKhaoSat) })
    loaiDonVi: LoaiDonViKhaoSat;

    @IsString()
    @IsOptional()
    @Prop()
    maDonVi: string;

    @IsString()
    @IsOptional()
    @Prop()
    tenDonVi: string;

    @IsString()
    @IsOptional()
    @Prop()
    idDonVi: string;

    @ValidateNested()
    @Type(() => ThongTinNguoiTao)
    @IsOptional()
    @Prop(raw({ type: ThongTinNguoiTaoSchema }))
    thongTinNguoiTao?: ThongTinNguoiTao;
}

export const KhaoSatSchema = SchemaFactory.createForClass(KhaoSat);
export type KhaoSatDocument = KhaoSat & mongoose.Document;
