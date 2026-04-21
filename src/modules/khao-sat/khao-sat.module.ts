import { Entity } from "@module/repository";
import { RepositoryProvider } from "@module/repository/common/repository";
import { Module } from "@nestjs/common";
import { CauTraLoiKhaoSaoInternalController } from "./controller/cau-tra-loi-khao-sat-internal.controller";
import { CauTraLoiKhaoSatPublicController } from "./controller/cau-tra-loi-khao-sat-public.controller";
import { CauTraLoiKhaoSatController } from "./controller/cau-tra-loi-khao-sat.controller";
import { DanhGiaGiangVienInternalController } from "./controller/danh-gia-giang-vien-internal.controller";
import { DanhGiaGiangVienController } from "./controller/danh-gia-giang-vien.controller";
import { DmCauHoiKhaoSatController } from "./controller/dm-cau-hoi-khao-sat.controller";
import { KhaoSatInternalController } from "./controller/khao-sat-internal.controller";
import { KhaoSatController } from "./controller/khao-sat.controller";
import { ThongTinKhaiBaoKhaoSatController } from "./controller/thong-tin-khai-bao-khao-sat.controller";
import { CauTraLoiKhaoSatMongoRepository } from "./repository/cau-tra-loi-khao-sat-mongo.repository";
import { DmCauHoiKhaoSatMongoRepository } from "./repository/dm-cau-hoi-khao-sat-mongo.repository";
import { ExternalDependencyRepository } from "./repository/external-dependency.repository";
import { KhaoSatMongoRepository } from "./repository/khao-sat-mongo.repository";
import { ThongTinKhaiBaoKhaoSatMongoRepository } from "./repository/thong-tin-khai-bao-khao-sat-mongo.repository";
import { CauTraLoiKhaoSatService } from "./service/cau-tra-loi-khao-sat.service";
import { DanhGiaGiangVienService } from "./service/danh-gia-giang-vien.service";
import { DmCauHoiKhaoSatService } from "./service/dm-cau-hoi-khai-bao-khao-sat.service";
import { KhaoSatService } from "./service/khao-sat.service";
import { ThongTinKhaiBaoKhaoSatService } from "./service/thong-tin-khai-bao-khao-sat.service";

@Module({
    controllers: [
        KhaoSatController,
        KhaoSatInternalController,
        CauTraLoiKhaoSatController,
        DanhGiaGiangVienController,
        DanhGiaGiangVienInternalController,
        CauTraLoiKhaoSatPublicController,
        ThongTinKhaiBaoKhaoSatController,
        DmCauHoiKhaoSatController,
        CauTraLoiKhaoSaoInternalController,
    ],
    providers: [
        KhaoSatService,
        CauTraLoiKhaoSatService,
        DanhGiaGiangVienService,
        ThongTinKhaiBaoKhaoSatService,
        DmCauHoiKhaoSatService,
        RepositoryProvider(Entity.KHAO_SAT, KhaoSatMongoRepository),
        RepositoryProvider(
            Entity.DOT_CHAM_DIEM_REN_LUYEN,
            ExternalDependencyRepository,
        ),
        RepositoryProvider(
            Entity.PHIEU_DIEM_REN_LUYEN,
            ExternalDependencyRepository,
        ),
        RepositoryProvider(Entity.SV_SU_KIEN, ExternalDependencyRepository),
        RepositoryProvider(
            Entity.CAU_TRA_LOI_KHAO_SAT,
            CauTraLoiKhaoSatMongoRepository,
        ),
        RepositoryProvider(
            Entity.THONG_TIN_KHAI_BAO_KHAO_SAT,
            ThongTinKhaiBaoKhaoSatMongoRepository,
        ),
        RepositoryProvider(
            Entity.DOT_CHAM_DIEM_REN_LUYEN,
            ExternalDependencyRepository,
        ),
        RepositoryProvider(
            Entity.PHIEU_DIEM_REN_LUYEN,
            ExternalDependencyRepository,
        ),
        RepositoryProvider(Entity.SV_SU_KIEN, ExternalDependencyRepository),
        RepositoryProvider(Entity.DOT_KHAO_SAT, ExternalDependencyRepository),
        RepositoryProvider(
            Entity.DM_CAU_HOI_KHAO_SAT,
            DmCauHoiKhaoSatMongoRepository,
        ),
        RepositoryProvider(
            Entity.THONG_TIN_NGUOI_KHAO_SAT,
            ExternalDependencyRepository,
        ),
    ],
    exports: [CauTraLoiKhaoSatService],
})
export class KhaoSatModule {}
