import { DmCauHoiKhaoSat } from "@module/khao-sat/entities/dm-cau-hoi-khao-sat.entity";
import { PartialType } from "@nestjs/swagger";

export class DmCauHoiKhaoSatConditionDto extends PartialType(DmCauHoiKhaoSat) {}
