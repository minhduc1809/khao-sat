import { KhoiKhaoSat } from "@module/khao-sat/entities/khoi-khao-sat.entity";
import { PickType } from "@nestjs/swagger";
import { ThongKeCauHoi } from "./thong-ke-cau-hoi.dto";

export class ThongKeKhoi extends PickType(KhoiKhaoSat, [
    "_id",
    "tieuDe",
    "moTa",
]) {
    thongKeCauHoi: ThongKeCauHoi[];
}
