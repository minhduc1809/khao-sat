import { OmitType } from "@nestjs/swagger";
import { CauTraLoiKhaoSat } from "../entities/cau-tra-loi-khao-sat.entity";

export class CreateCauTraLoiKhaoSatPublicDto extends OmitType(
    CauTraLoiKhaoSat,
    ["userId", "userCode", "startedAt", "duration", "vaiTro", "khoa", "nganh"],
) {}
