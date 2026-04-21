import { ThongTinKhaiBaoKhaoSat } from "@module/khao-sat/entities/thong-tin-khai-bao-khao-sat.entity";
import { PartialType } from "@nestjs/swagger";

export class ThongTinKhaiBaoKhaoSatConditionDto extends PartialType(
    ThongTinKhaiBaoKhaoSat,
) {}
