import { PartialType } from "@nestjs/swagger";
import { CreateThongTinKhaiBaoKhaoSatDto } from "./create-thong-tin-khai-bao-khao-sat.dto";

export class UpdateThongTinKhaiBaoKhaoSatDto extends PartialType(
    CreateThongTinKhaiBaoKhaoSatDto,
) {}
