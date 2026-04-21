import { StrObjectId } from "@common/constant";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IsBoolean, IsEnum, IsOptional, IsString } from "class-validator";
import { KieuDuLieuThongTinNguoiKhaoSat } from "../common/khao-sat.constant";
@Schema()
export class ThongTinKhaiBaoDotKhaoSat implements BaseEntity {
    @StrObjectId()
    _id: string;

    createdAt?: Date;
    updatedAt?: Date;

    @IsString()
    @Prop({ required: true })
    label: string;

    @IsString()
    @IsOptional()
    @Prop()
    value?: string;

    @IsBoolean()
    @IsOptional()
    @Prop()
    isRequired?: true;

    @IsString()
    @IsOptional()
    @Prop()
    moTa?: string;

    @IsString()
    @IsEnum(KieuDuLieuThongTinNguoiKhaoSat)
    @Prop({
        enum: Object.values(KieuDuLieuThongTinNguoiKhaoSat),
    })
    datatype: KieuDuLieuThongTinNguoiKhaoSat;
}

export const ThongTinKhaiBaoDotKhaoSatSchema = SchemaFactory.createForClass(
    ThongTinKhaiBaoDotKhaoSat,
);
