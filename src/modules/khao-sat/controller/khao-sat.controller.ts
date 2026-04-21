import {
    DPQueryScope,
    GetByIdQuery,
    GetManyQuery,
    GetPageQuery,
} from "@common/constant";
import {
    ApiCondition,
    ApiGet,
    ApiListResponse,
    ApiPageResponse,
    ApiRecordResponse,
} from "@common/decorator/api.decorator";
import {
    DataPartitionQueryScope,
    EnableDataPartition,
    ReqUser,
} from "@common/decorator/auth.decorator";
import {
    RequestCondition,
    RequestQuery,
} from "@common/decorator/query.decorator";
import { BaseControllerFactory } from "@config/controller/base-controller-factory";
import { QueryCondition } from "@module/repository/common/base-repository.interface";
import { SystemRole } from "@module/user/common/constant";
import { User } from "@module/user/entities/user.entity";
import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Put,
    Query,
    Res,
} from "@nestjs/common";
import { ApiQuery, ApiTags } from "@nestjs/swagger";
import { Response } from "express";
import {
    EXAMPLE_OBJECT_ID,
    LoaiKhaoSat,
    ThoiGianKhaoSat,
} from "../common/khao-sat.constant";
import { CloneKhaoSatDto } from "../dto/clone-khao-sat.dto";
import { CreateKhaoSatDto } from "../dto/create-khao-sat.dto";
import { KhaoSatConditionDto } from "../dto/khao-sat-condition.dto";
import { KichHoatKhaoSat } from "../dto/kich-hoat-khao-sat.dto";
import { UpdateKhaoSatDto } from "../dto/update-khao-sat.dto";
import { KhaoSat } from "../entities/khao-sat.entity";
import { KhaoSatService } from "../service/khao-sat.service";

@Controller("khao-sat")
@ApiTags("khao-sat")
export class KhaoSatController extends BaseControllerFactory<KhaoSat>(
    KhaoSat,
    KhaoSatConditionDto,
    CreateKhaoSatDto,
    UpdateKhaoSatDto,
    {
        routes: {
            updateById: {
                enable: false,
            },
            deleteById: {
                enable: false,
            },
            getById: {
                roles: [SystemRole.ADMIN, SystemRole.USER],
                enable: false,
            },
            create: {
                roles: [SystemRole.ADMIN, SystemRole.USER],
            },
            getMany: {
                enable: false,
            },
            getPage: {
                enable: false,
            },
        },

        dataPartition: { enable: false, queryScope: DPQueryScope.SUBTREE },
    },
) {
    constructor(private readonly khaoSatService: KhaoSatService) {
        super(khaoSatService);
    }

    @Post(":id/kich-hoat")
    async kichHoat(
        @ReqUser() u: User,
        @Param("id") id: string,
        @Body() dto: KichHoatKhaoSat,
    ) {
        const data = await this.khaoSatService.kichHoat(u, id, dto);
        return data;
    }

    @Get(":id/thong-ke")
    @ApiQuery({ name: "idDot", required: false, example: EXAMPLE_OBJECT_ID })
    @ApiQuery({ name: "idSuKien", required: false, example: EXAMPLE_OBJECT_ID })
    @ApiQuery({ name: "loai", required: false })
    async thongKeBieuMau(
        @ReqUser() u: User,
        @Param("id") id: string,
        @Query("idDot") idDot: string,
        @Query("idSuKien") idSuKien: string,
        @Query("loai") loai: string,
    ) {
        const data = await this.khaoSatService.thongKeBieuMau(u, id, {
            idDot,
            idSuKien,
            loai,
        });
        return data;
    }

    @Get(":id/nguoi-dung-khao-sat")
    @ApiGet()
    async nguoiDungGetKhaoSat(
        @Param("id") id: string,
        @RequestQuery() query: GetByIdQuery,
    ) {
        return this.khaoSatService.nguoiDungKhaoSatGetById(id, query);
    }

    @Get(":id/tong-hop")
    async tongHopTraLoiBieuMau(
        @ReqUser() u: User,
        @Param("id") id: string,
        @Res() res: Response,
    ) {
        await this.khaoSatService.tongHopTraLoi(u, id, res);
    }

    @Get("don-vi")
    async getPageDonVi(
        @ReqUser() u: User,
        @RequestCondition(KhaoSatConditionDto) condition: KhaoSatConditionDto,
        @RequestQuery() query: GetPageQuery,
    ) {
        return this.khaoSatService.getPageDonVi(u, condition, query);
    }

    @Get("don-vi/many")
    async getManyDonVi(
        @ReqUser() u: User,
        @RequestCondition(KhaoSatConditionDto) condition: KhaoSatConditionDto,
        @RequestQuery() query: GetManyQuery,
    ) {
        return this.khaoSatService.getManyDonVi(u, condition, query);
    }

    @Get("my/pageable")
    @ApiPageResponse(KhaoSat)
    @ApiGet()
    @ApiQuery({ name: "loai", enum: LoaiKhaoSat, required: false })
    @ApiQuery({ name: "thoiGian", enum: ThoiGianKhaoSat, required: false })
    @ApiQuery({ name: "idHinhThuc", required: false })
    @EnableDataPartition(false)
    async getMyPageable(
        @ReqUser() u: User,
        @RequestQuery() option: GetManyQuery,
        @Query("loai") loai: LoaiKhaoSat,
        @Query("thoiGian") thoiGian: ThoiGianKhaoSat,
        @Query("idHinhThuc") idHinhThuc: string,
    ) {
        const params = { loai, thoiGian };
        if (idHinhThuc !== undefined) {
            Object.assign(params, { idHinhThuc });
        }
        const data = await this.khaoSatService.getMyPageable(u, option, params);
        return data;
    }

    @Get("my/all")
    @ApiQuery({ name: "loai", enum: LoaiKhaoSat, required: false })
    @ApiQuery({ name: "thoiGian", enum: ThoiGianKhaoSat, required: false })
    @ApiQuery({ name: "idHinhThuc", required: false })
    @EnableDataPartition(false)
    async getMyAll(
        @ReqUser() u: User,
        @Query("loai") loai: LoaiKhaoSat,
        @Query("thoiGian") thoiGian: ThoiGianKhaoSat,
        @Query("idHinhThuc") idHinhThuc: string,
    ) {
        const params = { loai, thoiGian };
        if (idHinhThuc !== undefined) {
            Object.assign(params, { idHinhThuc });
        }
        const data = await this.khaoSatService.getMyAll(u, params);
        return data;
    }

    @Get("my/done")
    @EnableDataPartition(false)
    async getMyDone(@ReqUser() u: User) {
        const data = await this.khaoSatService.getMyDone(u);
        return data;
    }

    @Get("all")
    @ApiListResponse(KhaoSatConditionDto)
    async getAll(
        @ReqUser() u: User,
        @RequestCondition(KhaoSatConditionDto) condition: any,
    ) {
        const data = await this.khaoSatService.getMany(u, condition);
        return data;
    }

    @Get("many")
    // @DataPartitionQueryScope(DPQueryScope.ROOT_PATH)
    @ApiRecordResponse(KhaoSatConditionDto)
    @ApiCondition()
    @ApiGet()
    async getmany(
        @ReqUser() u: User,
        @RequestCondition(KhaoSatConditionDto) condition: any,
        @RequestQuery() query: GetManyQuery,
    ) {
        const data = await this.khaoSatService.getMany(u, condition, query);
        return data;
    }

    @Get("pageable")
    // @DataPartitionQueryScope(DPQueryScope.ROOT_PATH)
    @ApiPageResponse(KhaoSat)
    @ApiGet()
    @ApiCondition()
    async getPageable(
        @ReqUser() u: User,
        @RequestQuery() option: GetPageQuery,
        @RequestCondition(KhaoSatConditionDto) condition: any,
    ) {
        const data = await this.khaoSatService.getPage(u, condition, option);
        return data;
    }

    @Get("page")
    // @DataPartitionQueryScope(DPQueryScope.ROOT_PATH)
    @ApiPageResponse(KhaoSat)
    @ApiGet()
    @ApiCondition()
    async page(
        @ReqUser() u: User,
        @RequestQuery() option: GetPageQuery,
        @RequestCondition(KhaoSatConditionDto) condition: KhaoSatConditionDto,
    ) {
        const data = await this.khaoSatService.getPage(
            u,
            condition as QueryCondition<KhaoSat>,
            option,
        );
        return data;
    }

    @Get("admin/:id")
    async getById(@ReqUser() u: User, @Param("id") id: string) {
        const data = await this.khaoSatService.getById(u, id, {
            enableDataPartition: false,
        });
        return data;
    }

    @Get(":id")
    async userGetById(@ReqUser() u: User, @Param("id") id: string) {
        const data = await this.khaoSatService.getById(u, id);
        return data;
    }

    @Get(":id/export")
    async exportBieuMau(
        @ReqUser() u: User,
        @Param("id") id: string,
        @Res() res: Response,
    ) {
        const data = await this.khaoSatService.exportBieuMau(id, res);
        return data;
    }

    @Post(":id/clone")
    async clone(@Param("id") id: string, @Body() body: CloneKhaoSatDto) {
        return this.khaoSatService.clone(id, body);
    }

    @Put(":id")
    async updateById(
        @ReqUser() u: User,
        @Param("id") id: string,
        @Body() dto: UpdateKhaoSatDto,
    ) {
        const data = await this.khaoSatService.updateById(u, id, dto);
        return data;
    }

    @Delete(":id")
    async deleteById(@ReqUser() u: User, @Param("id") id: string) {
        const data = await this.khaoSatService.deleteById(u, id);
        return data;
    }

    // @Get(":id/thong-ke/trac-nghiem")
    // async thongKeTracNghiem(@Res() res: Response, @Param("id") id: string) {
    //     this.khaoSatService.thongKeThiTracNghiem(res, id);
    // }

    @Post(":id/fix/wrong-answer/choice")
    async fixWrongAnswerChoice(@Param("id") id: string) {
        await this.khaoSatService.fixChoiceWrongAnswer(id);
    }

    @Get("thuc-thi/dot/:idDot")
    @ApiGet()
    @ApiCondition()
    async getBieuMauThucThi(
        @Param("idDot") idDot: string,
        @RequestCondition(KhaoSatConditionDto) condition: KhaoSatConditionDto,
        @RequestQuery() query: GetManyQuery,
    ) {
        return this.khaoSatService.getThongTinKhaoSatThucThi(
            idDot,
            condition,
            query,
        );
    }
}
