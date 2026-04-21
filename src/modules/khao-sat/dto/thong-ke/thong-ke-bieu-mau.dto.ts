import { KhaoSat } from "@module/khao-sat/entities/khao-sat.entity";
import { PickType } from "@nestjs/swagger";
import { ThongKeKhoi } from "./thong-ke-khoi.dto";

export class ThongKeBieuMau extends PickType(KhaoSat, [
    "tieuDe",
    "moTa",
    "loai",
]) {
    _id: string;
    thongKeKhoi: ThongKeKhoi[];
}
