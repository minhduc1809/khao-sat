import { PickType } from "@nestjs/swagger";
import { CauTraLoiKhaoSat } from "../entities/cau-tra-loi-khao-sat.entity";

export class StartTracNghiemDto extends PickType(CauTraLoiKhaoSat, [
    "idKhaoSat",
    "idDot",
]) {}
