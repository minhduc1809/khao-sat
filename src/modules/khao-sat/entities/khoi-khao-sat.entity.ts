import { ObjectID } from "@common/constant";
import { Prop, raw, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Type } from "class-transformer";
import {
    Allow,
    IsBoolean,
    IsOptional,
    IsString,
    ValidateNested,
} from "class-validator";
import { CauHoiBieuMauSchema, CauHoiKhaoSat } from "./cau-hoi-khao-sat.entity";
import {
    CauHinhKhoiKhaoSat,
    CauHinhKhoiKhaoSatSchema,
} from "./cau-hinh-khoi-khao-sat.entity";
import mongoose from "mongoose";

@Schema()
export class KhoiKhaoSat {
    @Prop({ default: () => new ObjectID() })
    @IsOptional()
    @IsString()
    _id?: string;

    @IsString()
    @IsOptional()
    @Prop()
    tieuDe?: string;

    @IsBoolean()
    @IsOptional()
    @Prop()
    isTieuDeDanhMuc?: boolean;

    @IsString()
    @IsOptional()
    @Prop()
    moTa?: string;

    @IsBoolean()
    @IsOptional()
    @Prop({ default: true })
    show?: boolean;

    @IsBoolean()
    @IsOptional()
    @Prop({ default: false })
    isDanhGiaChuanDauRa?: boolean;

    @Allow()
    @Prop({ type: mongoose.Schema.Types.Mixed, default: () => ({}) })
    cauHinh?: CauHinhKhoiKhaoSat;

    @ValidateNested({ each: true })
    @Type(() => CauHoiKhaoSat)
    @Prop(raw([{ type: CauHoiBieuMauSchema }]))
    danhSachCauHoi: CauHoiKhaoSat[];
}

export const KhoiKhaoSatSchema = SchemaFactory.createForClass(KhoiKhaoSat);
