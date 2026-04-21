import { PickType } from "@nestjs/swagger";
import { CauTraLoiKhaoSat } from "../entities/cau-tra-loi-khao-sat.entity";

export class UpdateCauTraLoiKhaoSaoDto extends PickType(CauTraLoiKhaoSat, [
    "danhSachTraLoi",
    "tongDiem",
]) {}
