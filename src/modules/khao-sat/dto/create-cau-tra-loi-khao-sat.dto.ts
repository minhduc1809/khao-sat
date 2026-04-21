import { VaiTroNguoiDungKhaoSat } from "@module/dot-khao-sat/common/dot.constant";
import { OmitType } from "@nestjs/swagger";
import { IsEnum, IsOptional } from "class-validator";
import { CauTraLoiKhaoSat } from "../entities/cau-tra-loi-khao-sat.entity";

export class CreateCauTraLoiKhaoSat extends OmitType(CauTraLoiKhaoSat, [
    "userId",
    "userCode",
    "vaiTro",
    "hoTen",
    // "info",
    // "finishedAt",
    "khoa",
    "nganh",
    // "_id",
    // "duration",
    // "startedAt",
    // "userSsoId",
]) {
    @IsEnum(VaiTroNguoiDungKhaoSat)
    @IsOptional()
    vaiTroNguoiKhaoSat?: VaiTroNguoiDungKhaoSat;
}
