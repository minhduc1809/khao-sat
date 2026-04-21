import { OmitType } from "@nestjs/swagger";
import { KhaoSat } from "../entities/khao-sat.entity";

export class UpdateKhaoSatDto extends OmitType(KhaoSat, [
    "_id",
    "createdAt",
    "updatedAt",
]) {}
