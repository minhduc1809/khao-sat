import { InternalController } from "@common/decorator/route.decorator";
import { MessagePattern, Transport } from "@nestjs/microservices";
import { DanhGiaGiangVienService } from "../service/danh-gia-giang-vien.service";
import {
    DataPartitionQueryScope,
    EnableDataPartition,
    RequireDataPartition,
} from "@common/decorator/auth.decorator";
import { DPQueryScope } from "@common/constant/constant";
@EnableDataPartition(true)
@DataPartitionQueryScope(DPQueryScope.SUBTREE)
@RequireDataPartition(true)
@InternalController("danh-gia-giang-vien")
export class DanhGiaGiangVienInternalController {
    constructor(
        private readonly danhGiaGiangVienService: DanhGiaGiangVienService,
    ) {}

    @MessagePattern("danh-gia-giang-vien/exist-lop", Transport.TCP)
    async existTraLoiHocKy(data: {
        lopHocPhanId: string;
        sinhVienSsoId: string;
    }) {
        return this.danhGiaGiangVienService.existTraLoiLop(
            data.lopHocPhanId,
            data.sinhVienSsoId,
        );
    }

    @MessagePattern("danh-gia-giang-vien/hoc-ky/maHocKy", Transport.TCP)
    async getDanhGiaGiangVienTheoHocKy(data: {
        maHocKy: string;
        ssoIds: string[];
    }) {
        const { maHocKy, ssoIds } = data;
        return this.danhGiaGiangVienService.getDanhGiaGiangVienTheoHocKy(
            maHocKy,
            ssoIds,
        );
    }
}
