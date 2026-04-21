import { DmCauHoiKhaoSat } from "@module/khao-sat/entities/dm-cau-hoi-khao-sat.entity";
import { OmitType } from "@nestjs/swagger";

export class CreateDmCauHoiKhaoSatDto extends OmitType(DmCauHoiKhaoSat, [
    "_id",
]) {}
