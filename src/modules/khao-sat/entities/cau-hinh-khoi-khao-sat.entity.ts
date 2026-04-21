import { Schema, SchemaFactory } from "@nestjs/mongoose";
import { PickType } from "@nestjs/swagger";
import { CauHoiKhaoSat } from "./cau-hoi-khao-sat.entity";

@Schema({
    _id: false,
})
export class CauHinhKhoiKhaoSat extends PickType(CauHoiKhaoSat, [
    "loai",
    "gioiHanDuoiTuyenTinh",
    "gioiHanTrenTuyenTinh",
    "luaChon",
]) {}

export const CauHinhKhoiKhaoSatSchema =
    SchemaFactory.createForClass(CauHinhKhoiKhaoSat);
