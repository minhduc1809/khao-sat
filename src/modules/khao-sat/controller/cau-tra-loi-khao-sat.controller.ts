import {
    EnableDataPartition,
    RequireDataPartition,
    ReqUser,
} from "@common/decorator/auth.decorator";
import { BaseControllerFactory } from "@config/controller/base-controller-factory";
import { SystemRole } from "@module/user/common/constant";
import { User } from "@module/user/entities/user.entity";
import { Body, Controller, Get, Param, Post, Put, Query } from "@nestjs/common";
import { ApiQuery, ApiTags } from "@nestjs/swagger";
import { LoaiKhaoSat, LoaiKhaoSatSuKien } from "../common/khao-sat.constant";
import { CauTraLoiKhaoSatCondition } from "../dto/cau-tra-loi-khao-sat-condition.dto";
import { CreateCauTraLoiKhaoSat } from "../dto/create-cau-tra-loi-khao-sat.dto";
import { StartTracNghiemDto } from "../dto/start-trac-nghiem.dto";
import { UpdateCauTraLoiKhaoSaoDto } from "../dto/update-cau-tra-loi-khao-sat.dto";
import { CauTraLoiKhaoSat } from "../entities/cau-tra-loi-khao-sat.entity";
import { CauTraLoiKhaoSatService } from "../service/cau-tra-loi-khao-sat.service";

@Controller("cau-tra-loi-khao-sat")
@ApiTags("Cau tra loi khao sat")
// @EnableDataPartition(true)
////@ApiExcludeController()
export class CauTraLoiKhaoSatController extends BaseControllerFactory(
    CauTraLoiKhaoSat,
    CauTraLoiKhaoSatCondition,
    CreateCauTraLoiKhaoSat,
    UpdateCauTraLoiKhaoSaoDto,
    {
        routes: {
            getById: {
                roles: [SystemRole.ADMIN, SystemRole.USER],
            },
            updateById: {
                roles: [SystemRole.ADMIN, SystemRole.USER],
            },
            create: {
                roles: [SystemRole.ADMIN, SystemRole.USER],
            },
            getMany: {
                roles: [SystemRole.ADMIN, SystemRole.USER],
            },
            getPage: {
                roles: [SystemRole.ADMIN, SystemRole.USER],
            },
            deleteById: {
                roles: [SystemRole.ADMIN, SystemRole.USER],
            },
        },
    },
) {
    constructor(private readonly cauTraLoiService: CauTraLoiKhaoSatService) {
        super(cauTraLoiService);
    }

    @Post("me")
    async createMe(@Body() dto: CreateCauTraLoiKhaoSat, @ReqUser() u: User) {
        const data = await this.cauTraLoiService.userCreate(u, dto);
        return data;
    }

    @Put("me/save")
    async save(@Body() dto: CreateCauTraLoiKhaoSat, @ReqUser() u: User) {
        const data = await this.cauTraLoiService.userCreate(u, dto, "save");
        return data;
    }

    @Get("me/khao-sat/:idKhaoSat/dot/:idDot")
    async getCauTraLoiIdBieuMau(
        @ReqUser() u: User,
        @Param("idKhaoSat") idKhaoSat: string,
        @Param("idDot") idDot: string,
    ) {
        const data = await this.cauTraLoiService.userGetCauTraLoi(
            u,
            idKhaoSat,
            idDot,
        );
        return data;
    }

    @Get("khao-sat/:idSuKien/:loai/:ssoId")
    async getCauTraLoiKhaoSatSuKien(
        @Param("idSuKien") idSuKien: string,
        @Param("loai") loai: LoaiKhaoSatSuKien,
        @Param("ssoId") ssoId: string,
    ) {
        const data = await this.cauTraLoiService.userGetCauTraLoiKhaoSatSK(
            idSuKien,
            loai,
            ssoId,
        );
        return data;
    }

    @Get("id-khao-sat/da-tra-loi")
    @ApiQuery({ name: "loai", enum: LoaiKhaoSat, required: false })
    async getIdBieuMauDaTraLoi(
        @ReqUser() u: User,
        @Query("loai") loai: LoaiKhaoSat,
    ) {
        const data = await this.cauTraLoiService.getBieuMauIdDaTraLoi(u, {
            loai,
        });
        return data;
    }

    @Post("trac-nghiem/initialize/answer/khao-sat")
    async initTracNghiemAnswer(
        @ReqUser() user: User,
        @Body() dto: StartTracNghiemDto,
    ) {
        const data = await this.cauTraLoiService.startTracNghiem(user, dto);
        return data;
    }

    @Post("dong-bo-khao-sat/dot/:idDot")
    async dongBoCauTraLoiKhaoSat(@Param("idDot") idDot: string) {
        const data =
            await this.cauTraLoiService.dongBoDuLieuDanhGiaLopHocPhanChoDanhGiaGiangVien(
                idDot,
            );
        return data;
    }
}
