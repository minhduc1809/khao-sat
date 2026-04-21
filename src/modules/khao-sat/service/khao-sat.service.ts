import {
    ExportType,
    GetByIdQuery,
    GetManyQuery,
    GetPageQuery,
    ObjectID,
} from "@common/constant";
import { PageableDto } from "@common/dto/pageable.dto";
import { ExportUtil } from "@common/utils/export";
import { ApiError } from "@config/exception/api-error";
import { BaseService } from "@config/service/base.service";
import { DotKhaoSatRepository } from "@module/dot-khao-sat/repository/dot-khao-sat-repository.interface";
import { ThongTinNguoiTao } from "@module/ke-hoach-hoat-dong-nam/entities/thong-tin-nguoi-tao.entity";
import { Entity } from "@module/repository";
import {
    BaseQueryOption,
    CreateDocument,
    QueryCondition,
} from "@module/repository/common/base-repository.interface";
import { InjectRepository } from "@module/repository/common/repository";
import { User } from "@module/user/entities/user.entity";
import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from "@nestjs/common";
import { Response } from "express";
import fs from "fs";
import moment from "moment";
import path from "path";
import {
    LoaiCauHoiKhaoSat,
    LoaiKhaoSat,
    ThoiGianKhaoSat,
} from "../common/khao-sat.constant";
import { CloneKhaoSatDto } from "../dto/clone-khao-sat.dto";
import { KhaoSatConditionDto } from "../dto/khao-sat-condition.dto";
import { KichHoatKhaoSat } from "../dto/kich-hoat-khao-sat.dto";
import { KetQuaThongKe } from "../dto/thong-ke/ket-qua-thong-ke.dto";
import { ThongKeCauHoi } from "../dto/thong-ke/thong-ke-cau-hoi.dto";
import { ThongKeCot } from "../dto/thong-ke/thong-ke-cot-dto";
import { ThongKeKhoi } from "../dto/thong-ke/thong-ke-khoi.dto";
import { UpdateKhaoSatDto } from "../dto/update-khao-sat.dto";
import { CauHoiKhaoSat } from "../entities/cau-hoi-khao-sat.entity";
import { CauTraLoiKhaoSat } from "../entities/cau-tra-loi-khao-sat.entity";
import { KhaoSat, KhaoSatDocument } from "../entities/khao-sat.entity";
import { LuaChonKhaoSat } from "../entities/lua-chon-khao-sat.entity";
import { CauTraLoiKhaoSatRepository } from "../repository/cau-tra-loi-khao-sat.interface";
import { KhaoSatRepository } from "../repository/khao-sat.interface";

@Injectable()
export class KhaoSatService extends BaseService<KhaoSat, KhaoSatRepository> {
    constructor(
        @InjectRepository(Entity.KHAO_SAT)
        private readonly khaoSatRepo: KhaoSatRepository,
        @InjectRepository(Entity.CAU_TRA_LOI_KHAO_SAT)
        private readonly cauTraLoiKhaoSatRepo: CauTraLoiKhaoSatRepository,
        @InjectRepository(Entity.DOT_KHAO_SAT)
        private readonly dotKhaoSatRepo: DotKhaoSatRepository,
    ) {
        super(khaoSatRepo);
    }

    async nguoiDungKhaoSatGetById(id: string, query: GetByIdQuery) {
        query.select = {
            "danhSachKhoi.danhSachCauHoi.luaChon.dung": 0,
        };
        return this.khaoSatRepo.getById(id, query);
    }

    async create(
        user: User,
        dto: Partial<KhaoSat>,
        options?: BaseQueryOption<unknown>,
    ): Promise<KhaoSat> {
        const hoTen =
            user.fullname ||
            [user.lastname, user.firstname].filter(Boolean).join(" ") ||
            user.username;
        Object.assign(dto, {
            thongTinNguoiTao: {
                nhanSuSsoId: user.ssoId,
                ten: hoTen,
                maCanBo: user.username,
            } as ThongTinNguoiTao,
        });
        const res = await this.khaoSatRepo.create(
            dto as CreateDocument<KhaoSat>,
            options,
        );
        return res;
    }

    async getPageDonVi(
        user: User,
        condition: KhaoSatConditionDto,
        query: GetPageQuery,
    ) {
        return this.khaoSatRepo.getPage(
            condition as QueryCondition<KhaoSat>,
            query,
        );
    }

    async getManyDonVi(
        user: User,
        condition: KhaoSatConditionDto,
        query: GetManyQuery,
    ) {
        return this.khaoSatRepo.getMany(
            condition as QueryCondition<KhaoSat>,
            query,
        );
    }

    async kichHoat(u: User, id: string, dto: KichHoatKhaoSat) {
        const condition = {
            _id: id,
            kichHoat: !dto.kichHoat,
        };
        const res = await this.khaoSatRepo.updateOneSet(
            condition as QueryCondition<KhaoSat>,
            { kichHoat: dto.kichHoat } as UpdateKhaoSatDto,
            { new: true, enableDataPartition: false },
        );
        if (!res) {
            throw new BadRequestException();
        }
        return res;
    }
    private shuffleArray<T>(arrayList: T[]) {
        const n = arrayList.length;
        for (let i = n - 1; i >= 1; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arrayList[i], arrayList[j]] = [arrayList[j], arrayList[i]];
        }
        return arrayList;
    }

    private shuffleOptionList(optionList: LuaChonKhaoSat[]) {
        const n = optionList.length;
        for (let i = n - 1; i >= 1; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [optionList[i], optionList[j]] = [optionList[j], optionList[i]];
        }
        return optionList;
    }

    async getMyDone(u: User) {
        return this.cauTraLoiKhaoSatRepo.distinct(
            "idDot",
            {
                userCode: u.username,
            },
            { enableDataPartition: false },
        );
    }

    async getMyPageable(
        u: User,
        option: GetPageQuery,
        params: {
            loai?: LoaiKhaoSat;
            thoiGian?: ThoiGianKhaoSat;
            idHinhThuc?: string;
        },
    ) {
        const { data: p1, total: p2 } = this.khaoSatRepo.getPagingComponent(
            {},
            option,
        );
        p1.select("-danhSachKhoi.danhSachCauHoi.luaChon.dung");
        switch (params.thoiGian) {
            case ThoiGianKhaoSat.CHUA_DIEN_RA: {
                p1.select("-danhSachKhoi");
                break;
            }
            default: {
                break;
            }
        }
        const [data, total] = await Promise.all([p1, p2]);
        const idsBieuMau = data.map((b) => b._id);
        const answers = await this.cauTraLoiKhaoSatRepo.getMany({
            userCode: u.username,
            idKhaoSat: { $in: idsBieuMau },
            answered: true,
        });
        const attempMap = answers.reduce(
            (map: { [field: string]: number }, a) => {
                map[String(a.idKhaoSat)] = (map[String(a.idKhaoSat)] || 0) + 1;
                return map;
            },
            {},
        );
        const res = data.map((a) => {
            a.set("totalAttempt", attempMap[a._id] || 0, { strict: false });
            a.danhSachKhoi = this.shuffleArray(a.danhSachKhoi).map(
                (block: any) => {
                    block.danhSachCauHoi = block.danhSachCauHoi.map((q) => {
                        // block.danhSachCauHoi = this.shuffleArray(block.danhSachCauHoi).map(q => {
                        q.luaChon = this.shuffleOptionList(q.luaChon);
                        return q;
                    });
                    return block;
                },
            );
            return a;
        });

        return PageableDto.create(option, total, res);
    }

    async getMyAll(
        u: User,
        params: {
            loai?: LoaiKhaoSat;
            thoiGian?: ThoiGianKhaoSat;
            idHinhThuc?: string;
        },
    ) {
        let select = {};
        switch (params.thoiGian) {
            case ThoiGianKhaoSat.CHUA_DIEN_RA: {
                select = {
                    danhSachKhoi: 0,
                };
                break;
            }
            default: {
                select = {
                    "danhSachKhoi.danhSachCauHoi.luaChon.dung": 0,
                };
                break;
            }
        }
        const res = await this.khaoSatRepo.getMany(
            {},
            {
                select,
            },
        );
        const idsBieuMau = res.map((b) => b._id);
        const answers = await this.cauTraLoiKhaoSatRepo.getMany({
            userCode: u.username,
            idKhaoSat: { $in: idsBieuMau },
            answered: true,
        });
        const attempMap = answers.reduce(
            (map: { [field: string]: number }, a) => {
                map[String(a.idKhaoSat)] = (map[String(a.idKhaoSat)] || 0) + 1;
                return map;
            },
            {},
        );
        return res.map((a: KhaoSatDocument) => {
            a.set("totalAttempt", attempMap[a._id] || 0, { strict: false });
            return a;
        });
    }

    async updateById(u: User, id: string, dto: UpdateKhaoSatDto) {
        // await this.authAccess.validateAccessible(u, MaChucNang.KHAO_SAT_UPDATE);
        // await this.validateModifiable(id, "update");
        // const userCondition = await this.adminAccessCondition(u, {});
        const existsSetupDot = await this.dotKhaoSatRepo.getMany({
            idKhaoSat: id,
        });
        if (existsSetupDot.length) {
            throw ApiError.BadRequest("error-khao-sat-installed", {
                tenDot: existsSetupDot.map((el) => el.ten).join(", "),
            });
        }
        const finalCondition = {
            $and: [
                { _id: id },
                // , ...userCondition.$and
            ],
        };

        const res = await this.khaoSatRepo.updateOne(
            finalCondition as QueryCondition<KhaoSat>,
            dto,
        );
        switch (res.loai) {
            case LoaiKhaoSat.CUOC_THI:
            case LoaiKhaoSat.TRAC_NGIEM: {
                await this.cauTraLoiKhaoSatRepo.updateBulk(res, dto);
            }
        }
        return res;
    }

    async deleteById(u: User, id: string) {
        // await this.authAccess.validateAccessible(u, MaChucNang.KHAO_SAT_DELETE);
        // await this.validateModifiable(id, "delete");
        // const userCondition = await this.adminAccessCondition(u, {});
        const finalCondition = {
            $and: [
                { _id: id },
                // ...userCondition.$and
            ],
        };
        const exists = await this.dotKhaoSatRepo.exists({ idKhaoSat: id });
        if (exists) {
            throw new BadRequestException(
                "Đang đợt đánh giá giảng viên đang sử dụng biểu mẫu này",
            );
        }
        return this.khaoSatRepo.deleteOne(
            finalCondition as QueryCondition<KhaoSat>,
        );
    }

    async thongKeBieuMau(
        u: User,
        id: string,
        opts: { idDot?: string; idSuKien?: string; loai?: string } = {},
    ) {
        const { idDot, idSuKien, loai } = opts;
        let bieuMau: KhaoSat;
        if (!idDot) {
            const finalCondition = {
                $and: [
                    { _id: id },
                    // ...adminCondition.$and
                ],
            };
            bieuMau = await this.khaoSatRepo.getOne(
                finalCondition as QueryCondition<KhaoSat>,
                { enableDataPartition: false },
            );
            if (!bieuMau) {
                throw new NotFoundException();
            }
        } else {
            // await this.dotService.validateAccessAdmin(u, { _id: idDot });
            bieuMau = await this.khaoSatRepo.getById(id, {
                enableDataPartition: false,
            });
        }

        const mapCauHoi: { [field: string]: CauHoiKhaoSat } = {};
        bieuMau.danhSachKhoi.map((khoi) => {
            khoi.danhSachCauHoi.map((cauHoi) => {
                Object.assign(mapCauHoi, { [cauHoi._id]: cauHoi });
            });
        });

        const mapSoLuongTraLoi: { [field: string]: number } = {};
        const mapSoLuongLuaChon: { [field: string]: number } = {};
        const condition = { idKhaoSat: id };
        if (idDot) {
            Object.assign(condition, { idDot });
        }
        if (idSuKien) {
            Object.assign(condition, { idSuKien });
        }
        if (loai) {
            Object.assign(condition, { loaiKhaoSatSuKien: loai });
        }
        const listCauTraLoi: CauTraLoiKhaoSat[] =
            await this.cauTraLoiKhaoSatRepo.getMany(condition, {
                select: {
                    createdAt: 0,
                    updatedAt: 0,
                    __v: 0,
                    id: 0,
                },
                enableDataPartition: false,
            });

        for (let i0 = 0; i0 < listCauTraLoi.length; ++i0) {
            const doc = listCauTraLoi[i0];
            doc.danhSachTraLoi.forEach((traLoi) => {
                const cauHoi = mapCauHoi[traLoi.idCauHoi];
                if (cauHoi) {
                    mapSoLuongTraLoi[cauHoi._id] =
                        (mapSoLuongTraLoi[cauHoi._id] || 0) + 1;
                    switch (cauHoi.loai) {
                        case LoaiCauHoiKhaoSat.SINGLE_CHOICE:
                        case LoaiCauHoiKhaoSat.MULTIPLE_CHOICE:
                        case LoaiCauHoiKhaoSat.DROPDOWN_MENU: {
                            traLoi.listLuaChon.forEach((id) => {
                                mapSoLuongLuaChon[id] =
                                    (mapSoLuongLuaChon[id] || 0) + 1;
                            });
                            break;
                        }
                        case LoaiCauHoiKhaoSat.GRID_SINGLE_CHOICE:
                        case LoaiCauHoiKhaoSat.GRID_MULTIPLE_CHOICE: {
                            traLoi.listLuaChonBang.forEach((p) => {
                                const key = `${p.idHang}:${p.idCot}`;
                                mapSoLuongLuaChon[key] =
                                    (mapSoLuongLuaChon[key] || 0) + 1;
                            });
                            break;
                        }
                        case LoaiCauHoiKhaoSat.NUMERIC_RANGE: {
                            const key = `${cauHoi._id}:${traLoi.luaChonTuyenTinh}`;
                            mapSoLuongLuaChon[key] =
                                (mapSoLuongLuaChon[key] || 0) + 1;
                            break;
                        }
                        case LoaiCauHoiKhaoSat.RENDER_INPUT:
                        case LoaiCauHoiKhaoSat.TEXT: {
                            // TODO: Implement text
                            break;
                        }
                    }
                }
            });
        }
        const thongKeKhoi: ThongKeKhoi[] = bieuMau.danhSachKhoi.map((khoi) => {
            const thongKeCauHoi: ThongKeCauHoi[] = khoi.danhSachCauHoi.map(
                (cauHoi) => {
                    let ketQua: KetQuaThongKe[];
                    switch (cauHoi.loai) {
                        case LoaiCauHoiKhaoSat.SINGLE_CHOICE:
                        case LoaiCauHoiKhaoSat.MULTIPLE_CHOICE:
                        case LoaiCauHoiKhaoSat.DROPDOWN_MENU: {
                            ketQua = cauHoi.luaChon.map((luaChon) => {
                                return {
                                    noiDungLuaChon: luaChon.noiDung,
                                    idLuaChon: luaChon._id,
                                    soLuong:
                                        mapSoLuongLuaChon[luaChon._id] || 0,
                                };
                            });
                            break;
                        }
                        case LoaiCauHoiKhaoSat.GRID_SINGLE_CHOICE:
                        case LoaiCauHoiKhaoSat.GRID_MULTIPLE_CHOICE: {
                            ketQua = cauHoi.luaChonHang.reduce(
                                (list: KetQuaThongKe[], luaChonHang) => {
                                    const thongKeCot: ThongKeCot[] =
                                        cauHoi.luaChonCot.map((luaChonCot) => {
                                            return {
                                                idCot: luaChonCot._id,
                                                noiDungCot: luaChonCot.noiDung,
                                                soLuong:
                                                    mapSoLuongLuaChon[
                                                        `${luaChonHang._id}:${luaChonCot._id}`
                                                    ] || 0,
                                            };
                                        });
                                    return list.concat({
                                        noiDungHang: luaChonHang.noiDung,
                                        idHang: luaChonHang._id,
                                        thongKeCot,
                                    });
                                },
                                [],
                            );
                            break;
                        }
                        case LoaiCauHoiKhaoSat.NUMERIC_RANGE: {
                            ketQua = [];
                            for (
                                let num = cauHoi.gioiHanDuoiTuyenTinh;
                                num <= cauHoi.gioiHanTrenTuyenTinh;
                                ++num
                            ) {
                                ketQua.push({
                                    giaTriTuyenTinh: num,
                                    soLuong:
                                        mapSoLuongLuaChon[
                                            `${cauHoi._id}:${num}`
                                        ] || 0,
                                });
                            }
                        }
                    }
                    return {
                        _id: cauHoi._id,
                        noiDungCauHoi: cauHoi.noiDungCauHoi,
                        loai: cauHoi.loai,
                        soLuongTraLoi: mapSoLuongTraLoi[cauHoi._id] || 0,
                        ketQua,
                    };
                },
            );
            return {
                _id: khoi._id,
                tieuDe: khoi.tieuDe,
                moTa: khoi.moTa,
                thongKeCauHoi,
            };
        });
        return {
            _id: bieuMau._id,
            tieuDe: bieuMau.tieuDe,
            moTa: bieuMau.moTa,
            loai: bieuMau.loai,
            thongKeKhoi,
        };
    }

    async tongHopTraLoi(u: User, id: string, res: Response) {
        const finalCondition = { $and: [{ _id: id }] };
        const bieuMau = await this.khaoSatRepo.getOne(
            finalCondition as QueryCondition<KhaoSat>,
        );
        if (!bieuMau) {
            throw new NotFoundException();
        }

        const listCauTraLoi: CauTraLoiKhaoSat[] =
            await this.cauTraLoiKhaoSatRepo.getMany(
                { idKhaoSat: id },
                {
                    select: {
                        createdAt: 0,
                        updatedAt: 0,
                        __v: 0,
                        id: 0,
                    },
                },
            );

        const mapCauHoi: {
            [field: string]: {
                cauHoi: CauHoiKhaoSat;
                soThuTuKhoi: number;
                soThuTuCau: number;
            };
        } = {};
        bieuMau.danhSachKhoi.forEach((khoi, soThuTuKhoi) => {
            khoi.danhSachCauHoi.forEach((cauHoi, soThuTuCau) => {
                mapCauHoi[cauHoi._id] = { cauHoi, soThuTuKhoi, soThuTuCau };
            });
        });

        const mapLuaChon: { [field: string]: string } = {};
        bieuMau.danhSachKhoi.forEach((khoi) => {
            khoi.danhSachCauHoi.forEach((cauHoi) => {
                cauHoi?.luaChon?.forEach((luaChon) => {
                    mapLuaChon[[cauHoi._id, luaChon._id].join("|")] =
                        luaChon.noiDung;
                });
                cauHoi?.luaChonHang?.forEach((luaChon) => {
                    mapLuaChon[[cauHoi._id, luaChon._id].join("|")] =
                        luaChon.noiDung;
                });
                cauHoi?.luaChonCot?.forEach((luaChon) => {
                    mapLuaChon[[cauHoi._id, luaChon._id].join("|")] =
                        luaChon.noiDung;
                });
            });
        });

        const listKetQua = listCauTraLoi.map((cauTraLoi) => {
            const ketQua = {
                nguoiTraLoi: cauTraLoi.hoTen,
                maDinhDanh: cauTraLoi.userCode,
                khoaHoc: cauTraLoi.khoaHoc ?? "",
                nganh: cauTraLoi.nganh ?? "",
                khoa: cauTraLoi.khoa ?? "",
                lopHanhChinh: cauTraLoi.lopHanhChinh ?? "",
                thoiGianTraLoi: moment(cauTraLoi.updatedAt).format(
                    "HH:mm DD/MM/YYYY",
                ),
            };
            bieuMau.danhSachKhoi.forEach((khoi, i1) => {
                khoi.danhSachCauHoi.forEach((cauHoi, i2) => {
                    const prefix = `${i1 + 1}.${i2 + 1}`;
                    switch (cauHoi.loai) {
                        case LoaiCauHoiKhaoSat.SINGLE_CHOICE:
                        case LoaiCauHoiKhaoSat.MULTIPLE_CHOICE: {
                            const key = `${prefix}: ${cauHoi.noiDungCauHoi}`;
                            Object.assign(ketQua, { [key]: "" });
                            break;
                        }
                        case LoaiCauHoiKhaoSat.GRID_SINGLE_CHOICE:
                        case LoaiCauHoiKhaoSat.MULTIPLE_CHOICE:
                            {
                                cauHoi.luaChonHang.map((row) => {
                                    const keyRow = [cauHoi._id, row._id].join(
                                        "|",
                                    );
                                    const key = `${prefix}: ${cauHoi.noiDungCauHoi} - ${mapLuaChon[keyRow]}`;
                                    Object.assign(ketQua, { [key]: "" });
                                });
                            }
                            break;
                        case LoaiCauHoiKhaoSat.NUMERIC_RANGE: {
                            const key = `${prefix}: ${cauHoi.noiDungCauHoi} - ${cauHoi.gioiHanDuoiTuyenTinh}:${cauHoi.gioiHanTrenTuyenTinh}`;
                            Object.assign(ketQua, { [key]: "" });
                            break;
                        }
                        case LoaiCauHoiKhaoSat.RENDER_INPUT:
                        case LoaiCauHoiKhaoSat.TEXT: {
                            const key = `${prefix}: ${cauHoi.noiDungCauHoi}`;
                            Object.assign(ketQua, { [key]: "" });
                            break;
                        }
                        case LoaiCauHoiKhaoSat.UPLOAD_FILE: {
                            const key = `${prefix}: ${cauHoi.noiDungCauHoi}`;
                            Object.assign(ketQua, { [key]: "" });
                        }
                    }
                });
            });
            cauTraLoi.danhSachTraLoi.forEach((traLoi) => {
                if (traLoi.idCauHoi in mapCauHoi) {
                    const { cauHoi, soThuTuKhoi, soThuTuCau } =
                        mapCauHoi[traLoi.idCauHoi];
                    const prefix = `${soThuTuKhoi + 1}.${soThuTuCau + 1}`;
                    if (cauHoi) {
                        switch (cauHoi.loai) {
                            case LoaiCauHoiKhaoSat.SINGLE_CHOICE:
                            case LoaiCauHoiKhaoSat.MULTIPLE_CHOICE: {
                                const key = `${prefix}: ${cauHoi.noiDungCauHoi}`;
                                if (traLoi.listLuaChon.length > 0) {
                                    ketQua[key] = traLoi.listLuaChon
                                        .filter((luaChon) => luaChon)
                                        .map(
                                            (luaChon) =>
                                                mapLuaChon[
                                                    [cauHoi._id, luaChon].join(
                                                        "|",
                                                    )
                                                ],
                                        )
                                        .join("\n");
                                    if (traLoi.traLoiKhac) {
                                        ketQua[key] +=
                                            ` - ${traLoi.traLoiKhac}`;
                                    }
                                }
                                break;
                            }
                            case LoaiCauHoiKhaoSat.GRID_SINGLE_CHOICE:
                            case LoaiCauHoiKhaoSat.MULTIPLE_CHOICE: {
                                if (
                                    traLoi.listLuaChonBang &&
                                    traLoi.listLuaChonBang.length > 0
                                ) {
                                    traLoi.listLuaChonBang.map(
                                        (luaChonBang) => {
                                            const keyRow = [
                                                cauHoi._id,
                                                luaChonBang.idHang,
                                            ].join("|");
                                            const keyCol = [
                                                cauHoi._id,
                                                luaChonBang.idCot,
                                            ].join("|");
                                            const key = `${prefix}: ${cauHoi.noiDungCauHoi} - ${mapLuaChon[keyRow]}`;
                                            if (ketQua[key]) {
                                                ketQua[key] +=
                                                    `\n${mapLuaChon[keyCol]}`;
                                            } else {
                                                ketQua[key] =
                                                    mapLuaChon[keyCol];
                                            }
                                        },
                                    );
                                }
                                break;
                            }
                            case LoaiCauHoiKhaoSat.NUMERIC_RANGE: {
                                const key = `${prefix}: ${cauHoi.noiDungCauHoi} - ${cauHoi.gioiHanDuoiTuyenTinh}:${cauHoi.gioiHanTrenTuyenTinh}`;
                                ketQua[key] = traLoi.luaChonTuyenTinh;
                                break;
                            }
                            case LoaiCauHoiKhaoSat.RENDER_INPUT:
                            case LoaiCauHoiKhaoSat.TEXT: {
                                const key = `${prefix}: ${cauHoi.noiDungCauHoi}`;
                                ketQua[key] = traLoi.traLoiText;
                                break;
                            }
                            case LoaiCauHoiKhaoSat.UPLOAD_FILE: {
                                const key = `${prefix}: ${cauHoi.noiDungCauHoi}`;
                                ketQua[key] = traLoi.listUrlFile.join("\n");
                            }
                        }
                    }
                }
            });
            return ketQua;
        });
        const fileName = `ThongKeKhaoSat_${id}`;
        const buffer = await ExportUtil.exportExcelMultipleSheet([
            { data: listKetQua, sheetName: "ThongKe" },
        ]);
        ExportUtil.exportFileResponse(buffer, fileName, ExportType.XLSX, res);
    }

    async clone(id: string, body: CloneKhaoSatDto) {
        const thongTinKhaoSat = await this.khaoSatRepo.getById(id);
        if (!thongTinKhaoSat) {
            throw ApiError.BadRequest("error-khao-sat-not-found");
        }
        delete thongTinKhaoSat._id;
        thongTinKhaoSat.tieuDe = body.tieuDe;
        return this.khaoSatRepo.create(thongTinKhaoSat);
    }

    async exportBieuMau(id: string, res: Response) {
        const thongTinBieuMau = await this.khaoSatRepo.getById(id);
        if (!thongTinBieuMau) return null;
        const danhSachKhoi = thongTinBieuMau.danhSachKhoi.map((khoi) => {
            const danhSachCauHoi = khoi.danhSachCauHoi.map((cauHoi) => {
                if (cauHoi.loai === LoaiCauHoiKhaoSat.SINGLE_CHOICE) {
                    return {
                        isSimpleChoice: true,
                        tenCauHoi: cauHoi.noiDungCauHoi,
                        luaChon: cauHoi.luaChon.map((lc) => ({
                            noiDungCauTraLoi: lc.noiDung,
                            dung: lc.dung,
                        })),
                    };
                } else if (cauHoi.loai === LoaiCauHoiKhaoSat.MULTIPLE_CHOICE) {
                    return {
                        isMultipleChoice: true,
                        tenCauHoi: cauHoi.noiDungCauHoi,
                        luaChon: cauHoi.luaChon.map((lc) => ({
                            noiDungCauTraLoi: lc.noiDung,
                            dung: lc.dung,
                        })),
                    };
                } else if (cauHoi.loai === LoaiCauHoiKhaoSat.DROPDOWN_MENU) {
                    return {
                        isDropdownMenu: true,
                        tenCauHoi: cauHoi.noiDungCauHoi,
                        luaChon: cauHoi.luaChon.map((lc) => ({
                            noiDungCauTraLoi: lc.noiDung,
                            dung: lc.dung,
                        })),
                    };
                } else if (
                    cauHoi.loai === LoaiCauHoiKhaoSat.GRID_SINGLE_CHOICE
                ) {
                    return {
                        isGridSingleChoice: true,
                        tenCauHoi: cauHoi.noiDungCauHoi,
                        danhSachHang: cauHoi.luaChonHang.map((lch) => {
                            return {
                                noiDungHang: lch.noiDung,
                                luaChonCot: cauHoi.luaChonCot.map((lcc) => {
                                    return {
                                        noiDungCot: lcc.noiDung,
                                    };
                                }),
                            };
                        }),
                    };
                } else if (
                    cauHoi.loai === LoaiCauHoiKhaoSat.GRID_MULTIPLE_CHOICE
                ) {
                    return {
                        isGridMultipleChoice: true,
                        tenCauHoi: cauHoi.noiDungCauHoi,
                        danhSachHang: cauHoi.luaChonHang.map((lch) => {
                            return {
                                noiDungHang: lch.noiDung,
                                luaChonCot: cauHoi.luaChonCot.map((lcc) => {
                                    return {
                                        noiDungCot: lcc.noiDung,
                                    };
                                }),
                            };
                        }),
                    };
                } else if (cauHoi.loai === LoaiCauHoiKhaoSat.NUMERIC_RANGE) {
                    const luaChon = [];
                    for (
                        let i = cauHoi.gioiHanDuoiTuyenTinh;
                        i >= cauHoi.gioiHanTrenTuyenTinh;
                        i++
                    ) {
                        luaChon.push(i);
                    }
                    return {
                        isNumericRange: true,
                        tenCauHoi: cauHoi.noiDungCauHoi,
                        luaChon,
                    };
                } else if (
                    [
                        LoaiCauHoiKhaoSat.TEXT,
                        LoaiCauHoiKhaoSat.RENDER_INPUT,
                    ].includes(cauHoi.loai)
                ) {
                    return {
                        isText: true,
                        tenCauHoi: cauHoi.noiDungCauHoi,
                    };
                } else if (cauHoi.loai === LoaiCauHoiKhaoSat.UPLOAD_FILE) {
                    return {
                        isUploadFile: true,
                        tenCauHoi: cauHoi.noiDungCauHoi,
                    };
                }
            });
            return {
                danhSachCauHoi,
            };
        });
        const dataJson = {
            tieuDe: thongTinBieuMau.tieuDe,
            danhSachKhoi,
        };

        const fileTemplate = path.join(
            __dirname,
            "../template/bieu-mau-khao-sat.docx",
        );
        const fileBuffer = await fs.readFileSync(fileTemplate);
        const buffer = await ExportUtil.getDocxExportBuffer(
            dataJson,
            fileBuffer,
        );
        return ExportUtil.exportFileResponse(
            buffer,
            `bieu-mau-${thongTinBieuMau._id}.docx`,
            ExportType.WORD,
            res,
        );
    }

    async fixChoiceWrongAnswer(idKhaoSat: string) {
        const khaoSat = await this.khaoSatRepo.getById(idKhaoSat);
        if (khaoSat) {
            const mapCauHoi: Record<string, CauHoiKhaoSat> = {};
            const mapLuaChon: Record<string, LuaChonKhaoSat> = {};
            khaoSat.danhSachKhoi?.forEach((khoi) => {
                khoi.danhSachCauHoi?.forEach((cauHoi) => {
                    mapCauHoi[cauHoi._id] = cauHoi;
                    if (
                        cauHoi.loai === LoaiCauHoiKhaoSat.SINGLE_CHOICE ||
                        cauHoi.loai === LoaiCauHoiKhaoSat.MULTIPLE_CHOICE
                    ) {
                        cauHoi.luaChon?.forEach((luaChon) => {
                            mapLuaChon[luaChon._id] = luaChon;
                        });
                    }
                });
            });
            const mapLuaChonDung: Record<string, LuaChonKhaoSat> = {};
            khaoSat.danhSachKhoi?.forEach((khoi) => {
                khoi.danhSachCauHoi?.forEach((cauHoi) => {
                    let change = false;
                    if (
                        cauHoi.loai === LoaiCauHoiKhaoSat.SINGLE_CHOICE ||
                        cauHoi.loai === LoaiCauHoiKhaoSat.MULTIPLE_CHOICE
                    ) {
                        cauHoi?.luaChon.forEach((luaChon) => {
                            const luaChonKhac = mapLuaChon[luaChon._id];
                            if (luaChonKhac.noiDung !== luaChon.noiDung) {
                                change = true;
                                const key = [
                                    cauHoi._id,
                                    luaChonKhac.noiDung,
                                ].join();
                                mapLuaChonDung[key] = luaChon;
                            }
                        });
                    }
                    if (change) {
                        cauHoi.luaChon.forEach(
                            (i) => (i._id = new ObjectID().toHexString()),
                        );
                    }
                });
            });

            const cauTraLoiList = await this.cauTraLoiKhaoSatRepo.getMany({
                idKhaoSat,
            });
            // .then((res) => [res[0]]);
            for (const cauTraLoi of cauTraLoiList) {
                cauTraLoi.danhSachTraLoi.forEach((cau) => {
                    const cauGoc = mapCauHoi[cau.idCauHoi];
                    if (
                        cauGoc?.loai === LoaiCauHoiKhaoSat.SINGLE_CHOICE ||
                        cauGoc?.loai === LoaiCauHoiKhaoSat.MULTIPLE_CHOICE
                    ) {
                        const listLuaChonNew = cau.listLuaChon
                            .map((item) => {
                                return mapLuaChonDung[
                                    [cau.idCauHoi, item].join()
                                ]?.noiDung;
                            })
                            .filter((i) => i != null);
                        if (listLuaChonNew.length > 0) {
                            cau.listLuaChon = cau.listLuaChon.map((item) => {
                                return mapLuaChonDung[
                                    [cau.idCauHoi, item].join()
                                ]?.noiDung;
                            });
                        }
                        if (
                            cau.listLuaChon.sort().join("|") ===
                            cauGoc.luaChon
                                .filter((item) => item.dung)
                                .sort((a, b) =>
                                    a.noiDung.localeCompare(b.noiDung),
                                )
                                .map((i) => i.noiDung)
                                .join("|")
                        ) {
                            cau.diem = cauGoc.diem;
                            cau.correct = true;
                        } else {
                            cau.diem = 0;
                            cau.correct = false;
                        }
                    }
                });
                console.log("PRE", cauTraLoi.tongDiem);
                cauTraLoi.tongDiem = Number(
                    cauTraLoi.danhSachTraLoi
                        .reduce((sum, item) => sum + item.diem, 0)
                        .toFixed(2),
                );
                console.log("POST", cauTraLoi.tongDiem);
                await this.cauTraLoiKhaoSatRepo.updateById(
                    cauTraLoi._id,
                    cauTraLoi,
                );
            }
        }
        await this.khaoSatRepo.updateById(khaoSat._id, khaoSat);
    }

    async getThongTinKhaoSatThucThi(
        idDot: string,
        condition: KhaoSatConditionDto,
        query: GetManyQuery,
    ) {
        const thongTinDot = await this.dotKhaoSatRepo.getById(idDot, {
            population: [
                {
                    path: "khaoSat",
                },
            ],
        });
        let checkBieuMauDanhGiaClo = false;
        for (const khoi of thongTinDot.khaoSat.danhSachKhoi) {
            if (khoi?.isDanhGiaChuanDauRa) {
                checkBieuMauDanhGiaClo = true;
            }
        }
        if (!checkBieuMauDanhGiaClo) {
            return [thongTinDot.khaoSat];
        } else {
            Object.assign(condition, {
                khaoSatChaId: thongTinDot.idKhaoSat,
            });
            return this.khaoSatRepo.getMany(condition as any, query);
        }
    }
}
