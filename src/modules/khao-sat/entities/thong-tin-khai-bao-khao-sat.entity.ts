import { StrObjectId } from "@common/constant";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { Entity } from "@module/repository";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IsBoolean, IsEnum, IsOptional, IsString } from "class-validator";
import { KieuDuLieuThongTinNguoiKhaoSat } from "../common/khao-sat.constant";

@Schema({
    collection: Entity.THONG_TIN_KHAI_BAO_KHAO_SAT,
    timestamps: true,
})
export class ThongTinKhaiBaoKhaoSat implements BaseEntity {
    @StrObjectId()
    _id: string;

    createdAt?: Date;
    updatedAt?: Date;

    @IsString()
    @Prop({ unique: true, required: true })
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

export const ThongTinKhaiBaoKhaoSatSchema = SchemaFactory.createForClass(
    ThongTinKhaiBaoKhaoSat,
);
