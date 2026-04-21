import { DPQueryScope, GetManyQuery } from "@common/constant";
import { ApiCondition, ApiGet } from "@common/decorator/api.decorator";
import {
    Authorization,
    DataPartitionQueryScope,
    EnableDataPartition,
    RequireDataPartition,
    ReqUser,
} from "@common/decorator/auth.decorator";
import {
    RequestCondition,
    RequestQuery,
} from "@common/decorator/query.decorator";
import { User } from "@module/user/entities/user.entity";
import {
    Body,
    Controller,
    Get,
    Next,
    Param,
    Post,
    Put,
    Query,
    Res,
} from "@nestjs/common";
import { ApiQuery, ApiTags } from "@nestjs/swagger";
import { NextFunction, Response } from "express";
import { CreateCauTraLoiKhaoSat } from "../dto/create-cau-tra-loi-khao-sat.dto";
import { DanhGiaGiangVienService } from "../service/danh-gia-giang-vien.service";
import { CauTraLoiKhaoSatCondition } from "../dto/cau-tra-loi-khao-sat-condition.dto";

@Controller("danh-gia-giang-vien")
@ApiTags("Danh gia giang vien")
@Authorization()
//@ApiExcludeController()
export class DanhGiaGiangVienController {
    constructor(
        private readonly danhGiaGiangVienService: DanhGiaGiangVienService,
    ) {}

    @DataPartitionQueryScope(DPQueryScope.SUBTREE)
    @RequireDataPartition(false)
    @Get("dot/:idDot/thong-ke")
    @ApiCondition()
    @ApiGet()
    async thongKeDanhGiaGiangVienV2(
        @ReqUser() user: User,
        @Param("idDot") idDot: string,
        @RequestCondition(CauTraLoiKhaoSatCondition) condition: any,
        @RequestQuery() query: GetManyQuery,
    ) {
        return this.danhGiaGiangVienService.thongKeDanhGiaGiangVienV2(
            idDot,
            condition,
            query,
        );
    }

    @DataPartitionQueryScope(DPQueryScope.SUBTREE)
    @RequireDataPartition(false)
    @Get("dot/:idDot/thong-ke/export")
    @ApiGet()
    @ApiCondition()
    @ApiQuery({
        name: "idKhaoSat",
        type: String,
        required: false,
    })
    async exportThongKeDanhGiaGiangVien(
        @Param("idDot") idDot: string,
        @RequestCondition(CauTraLoiKhaoSatCondition) condition: any,
        @RequestQuery() query: GetManyQuery,
        @Query("idKhaoSat") idKhaoSat: string,
        @Res() res: Response,
        @Next() next: NextFunction,
    ) {
        return this.danhGiaGiangVienService.exportThongTinDanhGiaGiangVienVien(
            idDot,
            condition,
            query,
            idKhaoSat,
            res,
            next,
        );
    }

    @Get("giang-vien/:ssoId/dot/:idDot/thong-ke")
    async thongKeDanhGiaGiangVien(
        @ReqUser() user: User,
        @Param("ssoId") ssoId: string,
        @Param("idDot") idDot: string,
    ) {
        return this.danhGiaGiangVienService.thongKeDanhGiaGiangVien(
            ssoId,
            idDot,
        );
    }

    @Get("giang-vien/:ssoId/lop-hoc-phan/:idLopHocPhan/dot/:idDot/thong-ke")
    async thongKeDanhGiaGiangVienLopHocPhan(
        @ReqUser() user: User,
        @Param("ssoId") ssoId: string,
        @Param("idLopHocPhan") idLopHocPhan: string,
        @Param("idDot") idDot: string,
    ) {
        return this.danhGiaGiangVienService.thongKeDanhGiaGiangVien(
            ssoId,
            idDot,
            idLopHocPhan,
        );
    }

    @Get("giang-vien/:ssoId/lop-hoc-phan/:idLopHocPhan/thong-ke")
    async thongKeDanhGiaGiangVienLopHocPhanV2(
        @ReqUser() user: User,
        @Param("ssoId") ssoId: string,
        @Param("idLopHocPhan") idLopHocPhan: string,
    ) {
        return this.danhGiaGiangVienService.thongKeDanhGiaGiangVienV3(
            ssoId,
            idLopHocPhan,
        );
    }

    @Get("lop-hoc-phan/:lopHocPhanId")
    async getDanhGiaGiangVien(
        @ReqUser() user: User,
        @Param("lopHocPhanId") lopHocPhanId: string,
    ) {
        return this.danhGiaGiangVienService.getDanhGiaGiangVien(
            user,
            lopHocPhanId,
        );
    }

    @Get("thong-ke/dot-danh-gia/:idDot/xuat-bao-cao/gv/:gvSsoId")
    async xuatBaoCaoGv(
        @Res() res: Response,
        @Param("idDot") idDot: string,
        @Param("gvSsoId") gvSsoId: string,
        @ReqUser() u: User,
        @Next() next: NextFunction,
    ) {
        return this.danhGiaGiangVienService.exportZipThongKeGiangVien(
            u,
            idDot,
            gvSsoId,
            res,
            next,
        );
    }

    @DataPartitionQueryScope(DPQueryScope.ROOT_PATH)
    @RequireDataPartition(false)
    @Get("thong-ke/dot-danh-gia/:idDot/xuat-bao-cao/don-vi/all")
    async xuatBaoCaoDvAll(
        @Res() res: Response,
        @Param("idDot") idDot: string,
        @ReqUser() u: User,
        @Next() next: NextFunction,
    ) {
        await this.danhGiaGiangVienService.exportThongKeBaoBaoDonViAll(
            u,
            idDot,
            res,
            next,
        );
    }

    @Get("thong-ke/dot-danh-gia/:idDot/xuat-bao-cao/don-vi")
    async xuatBaoCaoDv(
        @Res() res: Response,
        @Param("idDot") idDot: string,
        @ReqUser() u: User,
        @Next() next: NextFunction,
    ) {
        await this.danhGiaGiangVienService.exportXuatBaoCaoTheoDonVi(
            idDot,
            u,
            res,
            next,
        );
    }

    @Get("thong-ke/dot-danh-gia/:idDot/xuat-bao-cao-sinh-vien")
    async xuatBaoCaoSV(
        @Res() res: Response,
        @Param("idDot") idDot: string,
        @ReqUser() u: User,
    ) {
        return null;
    }

    @Get("thong-ke/dot-danh-gia/:idDot/xuat-bao-cao-toan-vien")
    async xuatBaoCaoToanVien(
        @Res() res: Response,
        @Param("idDot") idDot: string,
        @ReqUser() u: User,
        @Next() next: NextFunction,
    ) {
        await this.danhGiaGiangVienService.exportXuatBaoCaoToanVien(
            u,
            idDot,
            res,
            next,
        );
    }

    @Post("me") //Node
    async sinhVienDanhGiaGiangVien(
        @ReqUser() user: User,
        @Body() body: CreateCauTraLoiKhaoSat,
    ) {
        return this.danhGiaGiangVienService.sinhVienDanhGiaGiangVien(
            user,
            body,
        );
    }

    @Put("me") //Node
    async sinhVienDanhGiaLaiGiangVien(
        @ReqUser() user: User,
        @Body() body: CreateCauTraLoiKhaoSat,
    ) {
        return this.danhGiaGiangVienService.sinhVienDanhGiaGiangVien(
            user,
            body,
            "save",
        );
    }

    @Post("hoc-ky/:maHocKy")
    async getDanhGiaGiangVienTheoHocKy(
        @Param("maHocKy") maHocKy: string,
        @Body() ssoIds: string[],
    ) {
        return this.danhGiaGiangVienService.getDanhGiaGiangVienTheoHocKy(
            maHocKy,
            ssoIds,
        );
    }
}
