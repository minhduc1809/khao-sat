import { PickType } from "@nestjs/swagger";
import { KhaoSat } from "../entities/khao-sat.entity";

export class CloneKhaoSatDto extends PickType(KhaoSat, ["tieuDe"]) {}
