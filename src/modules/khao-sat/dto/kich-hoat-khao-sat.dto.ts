import { PickType } from "@nestjs/swagger";
import { KhaoSat } from "../entities/khao-sat.entity";

export class KichHoatKhaoSat extends PickType(KhaoSat, ["kichHoat"]) {}
