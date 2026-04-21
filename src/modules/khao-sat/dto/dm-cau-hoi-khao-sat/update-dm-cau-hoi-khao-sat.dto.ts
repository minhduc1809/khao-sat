import { PartialType } from "@nestjs/swagger";
import { CreateDmCauHoiKhaoSatDto } from "./create-dm-cau-hoi-khao-sat.dto";

export class UpdateDmCauHoiKhaoSatDto extends PartialType(
    CreateDmCauHoiKhaoSatDto,
) {}
