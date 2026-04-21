import { LoaiDot } from "@module/dot-khao-sat/common/dot.constant";
import { PartialType } from "@nestjs/swagger";
import { Allow, IsOptional, IsString } from "class-validator";
import { CauTraLoiKhaoSat } from "../entities/cau-tra-loi-khao-sat.entity";

export class CauTraLoiKhaoSatCondition extends PartialType(CauTraLoiKhaoSat) {
    @IsOptional()
    _id?: any;

    @IsOptional()
    "idKhaoSat": any;

    @IsOptional()
    "hoTen": any;

    @IsOptional()
    "userId": any;

    @IsOptional()
    "userCode": any;

    @IsOptional()
    "vaiTro": any;

    @IsOptional()
    "info": any;

    @IsOptional()
    "info.anToan": any;

    @IsString()
    @IsOptional()
    giangVienSsoId: string;

    @IsOptional()
    idDot?: any;

    @IsOptional()
    mode: LoaiDot;

    @Allow()
    "danhSachTraLoi.traLoiText": any;

    @Allow()
    "danhSachTraLoi.idCauHoi": any;

    @Allow()
    "$and": any;

    @Allow()
    "$or": any;

    @IsOptional()
    lopHocPhanId: string;

    @IsOptional()
    maHocPhan?: string;
}
