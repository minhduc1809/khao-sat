import { CauHoiKhaoSat } from "@module/khao-sat/entities/cau-hoi-khao-sat.entity";
import { PickType } from "@nestjs/swagger";
import { KetQuaThongKe } from "./ket-qua-thong-ke.dto";

export class ThongKeCauHoi extends PickType(CauHoiKhaoSat, [
    "_id",
    "loai",
    "noiDungCauHoi",
    "luaChon",
    "luaChonCot",
    "luaChonHang",
    "gioiHanDuoiTuyenTinh",
    "gioiHanTrenTuyenTinh",
]) {
    soLuongTraLoi: number;
    ketQua: KetQuaThongKe[];
}
