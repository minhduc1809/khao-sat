import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Allow, IsBoolean } from "class-validator";
import { ELoaiDoiTuongKhaoSat } from "../common/khao-sat.constant";

@Schema()
export class ThongTinDoiTuongKhaoSat {
    @Prop()
    @Allow()
    loaiDoiTuong: ELoaiDoiTuongKhaoSat;

    @Prop()
    @Allow()
    danhSachDoiTuong: string[];

    @Prop()
    @IsBoolean()
    manual: boolean;
}

export const ThongTinDoiTuongBieuMauSchema = SchemaFactory.createForClass(
    ThongTinDoiTuongKhaoSat,
);
