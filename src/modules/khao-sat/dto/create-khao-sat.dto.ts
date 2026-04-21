import { OmitType } from "@nestjs/swagger";
import { KhaoSat } from "../entities/khao-sat.entity";

export class CreateKhaoSatDto extends OmitType(KhaoSat, [
    "_id",
    "createdAt",
    "updatedAt",
]) {}
