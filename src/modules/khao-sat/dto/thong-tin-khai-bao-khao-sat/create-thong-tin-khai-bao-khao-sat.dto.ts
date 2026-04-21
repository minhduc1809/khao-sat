import { ThongTinKhaiBaoKhaoSat } from "@module/khao-sat/entities/thong-tin-khai-bao-khao-sat.entity";
import { OmitType } from "@nestjs/swagger";

export class CreateThongTinKhaiBaoKhaoSatDto extends OmitType(
    ThongTinKhaiBaoKhaoSat,
    ["_id", "createdAt", "updatedAt"],
) {}
