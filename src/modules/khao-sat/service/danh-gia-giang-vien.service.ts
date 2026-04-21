import {
    exportFileHelper,
    ExportType,
    GetManyQuery,
    OperatorType,
} from "@common/constant";
import { StringUtil } from "@common/utils/string.util";
import { ApiError } from "@config/exception/api-error";
import { LoaiDot } from "@module/dot-khao-sat/common/dot.constant";
import { DotKhaoSat } from "@module/dot-khao-sat/entities/dot-khao-sat.entity";
import { DotKhaoSatRepository } from "@module/dot-khao-sat/repository/dot-khao-sat-repository.interface";
import { ThongTinNguoiKhaoSatRepository } from "@module/dot-khao-sat/repository/thong-tin-nguoi-tham-gia-khao-sat-repository.interface";
import { Entity } from "@module/repository";
import {
    CreateDocument,
    QueryCondition,
} from "@module/repository/common/base-repository.interface";
import { InjectRepository } from "@module/repository/common/repository";
import { User } from "@module/user/entities/user.entity";
import { Injectable } from "@nestjs/common";
import { NextFunction, Response } from "express";
import xlsx from "xlsx";
import { LoaiCauHoiKhaoSat, LoaiKhaoSat } from "../common/khao-sat.constant";
import { CauTraLoiKhaoSatCondition } from "../dto/cau-tra-loi-khao-sat-condition.dto";
import { CreateCauTraLoiKhaoSat } from "../dto/create-cau-tra-loi-khao-sat.dto";
import { KetQuaThongKe } from "../dto/thong-ke/ket-qua-thong-ke.dto";
import { ThongKeCauHoi } from "../dto/thong-ke/thong-ke-cau-hoi.dto";
import { ThongKeCot } from "../dto/thong-ke/thong-ke-cot-dto";
import { ThongKeKhoi } from "../dto/thong-ke/thong-ke-khoi.dto";
import { CauHoiKhaoSat } from "../entities/cau-hoi-khao-sat.entity";
import { CauTraLoiKhaoSat } from "../entities/cau-tra-loi-khao-sat.entity";
import { CauTraLoiKhaoSatRepository } from "../repository/cau-tra-loi-khao-sat.interface";
import { KhaoSatRepository } from "../repository/khao-sat.interface";
import { KhaoSat } from "../entities/khao-sat.entity";
import moment from "moment";
import fs from "fs";
import path from "path";

import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const Zip = require("adm-zip");
@Injectable()
export class DanhGiaGiangVienService {
    constructor(
        @InjectRepository(Entity.CAU_TRA_LOI_KHAO_SAT)
        private readonly cauTraLoiKhaoSatRepo: CauTraLoiKhaoSatRepository,
        @InjectRepository(Entity.DOT_KHAO_SAT)
        private readonly dotKhaoSatRepo: DotKhaoSatRepository,
        @InjectRepository(Entity.KHAO_SAT)
        private readonly khaoSatRepo: KhaoSatRepository,
        @InjectRepository(Entity.THONG_TIN_NGUOI_KHAO_SAT)
        private readonly thongTinNguoiKhaoSatRepo: ThongTinNguoiKhaoSatRepository,
    ) {}
    async thongKeDanhGiaGiangVienV3(
        giangVienSsoId: string,
        lopHocPhanId: string,
    ) {
        const danhSachCauTraLoi = await this.cauTraLoiKhaoSatRepo.getMany(
            {
                giangVienSsoId,
                lopHocPhanId,
            },
            {
                filters: [],
                population: [],
                select: {
                    ssoIdSinhVien: 0,
                    cmtCccd: 0,
                    danToc: 0,
                    email: 0,
                    gioiTinh: 0,
                    hoTen: 0,
                    lopHanhChinh: 0,
                    maLop: 0,
                    nguoiTraLoi: 0,
                    soDienThoai: 0,
                    userCode: 0,
                    userId: 0,
                    userSsoId: 0,
                },
            },
        );

        const dot = await this.dotKhaoSatRepo.getById(
            String(danhSachCauTraLoi[0].idDot),
            {
                population: [{ path: "khaoSat" }],
                select: {
                    userList: 0,
                },
            },
        );

        const mapThongTinGiangVien = danhSachCauTraLoi.reduce<{
            [key: string]: {
                ssoId: string;
                tenGiangVien: string;
                maGiangVien: string;
                listCauTraLoi: CauTraLoiKhaoSat[];
            };
        }>((pre, curr) => {
            if (!pre[curr.giangVienSsoId]) {
                pre[curr.giangVienSsoId] = {
                    maGiangVien: curr.maGiangVien,
                    ssoId: curr.giangVienSsoId,
                    tenGiangVien: curr.hoTenGiangVien,
                    listCauTraLoi: [],
                };
            }
            pre[curr.giangVienSsoId].listCauTraLoi.push(curr);
            return pre;
        }, {});
        return Object.keys(mapThongTinGiangVien).map((e) => {
            const { maGiangVien, listCauTraLoi, ssoId, tenGiangVien } =
                mapThongTinGiangVien[e];

            return {
                maGiangVien,
                tenGiangVien,
                ssoId,
                thongKe: this.thongKeKhaoSat(listCauTraLoi, dot),
            };
        });
    }

    async thongKeDanhGiaGiangVienV2(
        idDot: string,
        condition: any,
        query: GetManyQuery,
    ) {
        const dot = await this.dotKhaoSatRepo.getById(idDot, {
            population: [{ path: "khaoSat" }],
            select: {
                userList: 0,
            },
        });

        const danhSachCauTraLoi = await this.cauTraLoiKhaoSatRepo.getMany(
            {
                idDot,
                ...condition,
            },
            {
                ...query,
                select: {
                    ssoIdSinhVien: 0,
                    cmtCccd: 0,
                    danToc: 0,
                    email: 0,
                    gioiTinh: 0,
                    hoTen: 0,
                    lopHanhChinh: 0,
                    maLop: 0,
                    nguoiTraLoi: 0,
                    soDienThoai: 0,
                    userCode: 0,
                    userId: 0,
                    userSsoId: 0,
                },
                enableDataPartition: false,
            },
        );

        const mapThongTinGiangVien = danhSachCauTraLoi.reduce<{
            [key: string]: {
                ssoId: string;
                tenGiangVien: string;
                maGiangVien: string;
                listCauTraLoi: CauTraLoiKhaoSat[];
            };
        }>((pre, curr) => {
            if (!pre[curr.giangVienSsoId]) {
                pre[curr.giangVienSsoId] = {
                    maGiangVien: curr.maGiangVien,
                    ssoId: curr.giangVienSsoId,
                    tenGiangVien: curr.hoTenGiangVien,
                    listCauTraLoi: [],
                };
            }
            pre[curr.giangVienSsoId].listCauTraLoi.push(curr);
            return pre;
        }, {});
        return Object.keys(mapThongTinGiangVien).map((e) => {
            const { maGiangVien, listCauTraLoi, ssoId, tenGiangVien } =
                mapThongTinGiangVien[e];

            return {
                maGiangVien,
                tenGiangVien,
                ssoId,
                thongKe: this.thongKeKhaoSat(listCauTraLoi, dot),
            };
        });
    }

    private thongKeKhaoSat(listCauTraLoi: CauTraLoiKhaoSat[], dot: DotKhaoSat) {
        const mapCauHoi: { [field: string]: CauHoiKhaoSat } = {};
        dot.khaoSat.danhSachKhoi.map((khoi) => {
            khoi.danhSachCauHoi.map((cauHoi) => {
                Object.assign(mapCauHoi, { [cauHoi._id]: cauHoi });
            });
        });
        const mapSoLuongTraLoi: { [field: string]: number } = {};
        const mapSoLuongLuaChon: { [field: string]: number } = {};

        for (let i0 = 0; i0 < listCauTraLoi.length; ++i0) {
            const doc = listCauTraLoi[i0];
            doc.danhSachTraLoi.forEach((traLoi) => {
                const cauHoi = mapCauHoi[traLoi.idCauHoi];
                if (cauHoi) {
                    if (
                        [
                            LoaiCauHoiKhaoSat.TEXT,
                            LoaiCauHoiKhaoSat.UPLOAD_FILE,
                            LoaiCauHoiKhaoSat.RENDER_INPUT,
                        ].includes(cauHoi.loai)
                    ) {
                        if (traLoi.traLoiText && traLoi.traLoiText !== "") {
                            mapSoLuongTraLoi[cauHoi._id] =
                                (mapSoLuongTraLoi[cauHoi._id] || 0) + 1;
                        }
                    } else {
                        mapSoLuongTraLoi[cauHoi._id] =
                            (mapSoLuongTraLoi[cauHoi._id] || 0) + 1;
                    }
                    switch (cauHoi.loai) {
                        case LoaiCauHoiKhaoSat.SINGLE_CHOICE:
                        case LoaiCauHoiKhaoSat.MULTIPLE_CHOICE:
                        case LoaiCauHoiKhaoSat.DROPDOWN_MENU: {
                            traLoi.listLuaChon.forEach((idLuaChon) => {
                                const key = [
                                    cauHoi.noiDungCauHoi,
                                    idLuaChon,
                                ].join("|");
                                mapSoLuongLuaChon[key] =
                                    (mapSoLuongLuaChon[key] || 0) + 1;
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
                        case LoaiCauHoiKhaoSat.UPLOAD_FILE:
                        case LoaiCauHoiKhaoSat.RENDER_INPUT:
                        case LoaiCauHoiKhaoSat.TEXT: {
                            // TODO: Implement text
                            break;
                        }
                    }
                }
            });
        }
        const thongKeKhoi: ThongKeKhoi[] = dot.khaoSat.danhSachKhoi.map(
            (khoi) => {
                const thongKeCauHoi: ThongKeCauHoi[] = khoi.danhSachCauHoi.map(
                    (cauHoi) => {
                        let ketQua: KetQuaThongKe[];
                        switch (cauHoi.loai) {
                            case LoaiCauHoiKhaoSat.SINGLE_CHOICE:
                            case LoaiCauHoiKhaoSat.MULTIPLE_CHOICE:
                            case LoaiCauHoiKhaoSat.DROPDOWN_MENU: {
                                ketQua = cauHoi.luaChon.map((luaChon) => {
                                    const key = [
                                        cauHoi.noiDungCauHoi,
                                        luaChon._id,
                                    ].join("|");
                                    const key2 = [
                                        cauHoi.noiDungCauHoi,
                                        luaChon.noiDung,
                                    ].join("|");
                                    return {
                                        noiDungLuaChon: luaChon.noiDung,
                                        idLuaChon: luaChon._id,
                                        soLuong:
                                            mapSoLuongLuaChon[key] ||
                                            mapSoLuongLuaChon[key2] ||
                                            0,
                                    };
                                });
                                break;
                            }
                            case LoaiCauHoiKhaoSat.GRID_SINGLE_CHOICE:
                            case LoaiCauHoiKhaoSat.GRID_MULTIPLE_CHOICE: {
                                ketQua = cauHoi.luaChonHang.reduce(
                                    (list: KetQuaThongKe[], luaChonHang) => {
                                        const thongKeCot: ThongKeCot[] =
                                            cauHoi.luaChonCot.map(
                                                (luaChonCot) => {
                                                    return {
                                                        idCot: luaChonCot._id,
                                                        noiDungCot:
                                                            luaChonCot.noiDung,
                                                        soLuong:
                                                            mapSoLuongLuaChon[
                                                                `${luaChonHang._id}:${luaChonCot._id}`
                                                            ] || 0,
                                                    };
                                                },
                                            );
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
            },
        );
        return thongKeKhoi;
    }

    async thongKeDanhGiaGiangVien(
        ssoId: string,
        idDot: string,
        idLopHocPhan?: string,
    ) {
        const dot = await this.dotKhaoSatRepo.getById(idDot, {
            population: [{ path: "khaoSat" }],
            select: {
                userList: 0,
            },
        });
        const conditionCauTraLoi: QueryCondition<CauTraLoiKhaoSat> = {
            giangVienSsoId: ssoId,
            idDot,
        };
        const query: any = {};
        query.enableDataPartition = false;
        if (idLopHocPhan) {
            conditionCauTraLoi.lopHocPhanId = idLopHocPhan;
            query.enableDataPartition = true;
        }
        const danhSachCauTraLoi = await this.cauTraLoiKhaoSatRepo.getMany(
            conditionCauTraLoi,
            {
                filters: [],
                population: [],
                select: {
                    ssoIdSinhVien: 0,
                    cmtCccd: 0,
                    danToc: 0,
                    email: 0,
                    gioiTinh: 0,
                    hoTen: 0,
                    lopHanhChinh: 0,
                    maLop: 0,
                    nguoiTraLoi: 0,
                    soDienThoai: 0,
                    userCode: 0,
                    userId: 0,
                    userSsoId: 0,
                    ...query,
                },
            },
        );
        return {
            _id: dot.khaoSat._id,
            tieuDe: dot.khaoSat.tieuDe,
            moTa: dot.khaoSat.moTa,
            loai: dot.khaoSat.loai,
            thongKeKhoi: this.thongKeKhaoSat(danhSachCauTraLoi, dot),
        };
    }

    async getDanhGiaGiangVien(user: User, lopHocPhanId: string) {
        const dot = await this.dotKhaoSatRepo.getMany(
            {
                loai: LoaiDot.DANH_GIA_GIANG_VIEN,
                "userList.ssoId": user?.ssoId,
            },
            { select: { _id: 1 } },
        );
        return this.cauTraLoiKhaoSatRepo.getMany(
            {
                userSsoId: user.ssoId,
                lopHocPhanId,
            },
            {
                filters: [
                    {
                        field: "idDot",
                        operator: OperatorType.INCLUDE,
                        values: dot.map((e) => e._id),
                    },
                ],
            },
        );
    }

    /**
     *
     * @param maHocKy Mã học kỳ tính toán
     * @param ssoIds Danh sách sso id của sinh viên, có thể null
     * @returns map đánh giá giảng viên của sinh viên trong học kỳ
     */
    async getDanhGiaGiangVienTheoHocKy(maHocKy: string, ssoIds: string[]) {
        type thongTinDanhGiaGiangVienRecord = Record<
            string,
            { tenLopDaDanhGia: string[] }
        >;

        // Lấy các đợt khảo sát theo mã học kỳ
        const dotDanhGiaGiangVien = await this.dotKhaoSatRepo.getMany(
            {
                loai: LoaiDot.DANH_GIA_GIANG_VIEN,
                maHocKy,
            },
            {
                select: {
                    _id: 1,
                },
            },
        );

        // Lấy câu trả lời từ khảo sát dựa trên danh sách đợt và ssoIds
        const cauTraLoiKhaoSatCondition: QueryCondition<CauTraLoiKhaoSat> = {
            idDot: { $in: dotDanhGiaGiangVien.map((e) => e._id) },
            answered: true,
        };
        if (ssoIds != null) {
            cauTraLoiKhaoSatCondition.userSsoId = { $in: ssoIds };
        }
        const cauTraLoi = await this.cauTraLoiKhaoSatRepo.getMany(
            cauTraLoiKhaoSatCondition,
            {
                select: {
                    userSsoId: 1,
                    maLop: 1,
                },
            },
        );

        const result: thongTinDanhGiaGiangVienRecord = cauTraLoi.reduce(
            (acc, curr) => {
                const { userSsoId, maLop } = curr;
                if (!acc[userSsoId]) {
                    acc[userSsoId] = { tenLopDaDanhGia: [] };
                }
                acc[userSsoId].tenLopDaDanhGia.push(maLop);
                return acc;
            },
            {},
        );

        return result;
    }

    private async validateThongTinDanhGianGiangVien(
        giangVienSsoId: string,
        sinhVienSsoId: string,
        lopHocPhanId: string,
    ) {
        if (!giangVienSsoId || !sinhVienSsoId || !lopHocPhanId) {
            throw ApiError.BadRequest("error-thong-tin-nguoi-dung-not-found");
        }
    }

    async sinhVienDanhGiaGiangVien(
        user: User,
        dto: CreateCauTraLoiKhaoSat,
        mode: "create" | "save" = "create",
    ) {
        if (
            !dto.idDot ||
            !dto.maGiangVien ||
            !dto.giangVienSsoId ||
            !dto.maLop
        ) {
            return null;
        }

        const date = new Date();
        const thongTinDot = await this.dotKhaoSatRepo.getOne({
            _id: dto.idDot as string,
            kichHoat: true,
            thoiGianBatDau: {
                $lte: date,
            },
            thoiGianKetThuc: {
                $gte: date,
            },
        });
        if (!thongTinDot)
            throw ApiError.BadRequest("error-dot-khao-sat-not-found");
        const khaoSat = await this.khaoSatRepo.getById(String(dto.idKhaoSat));

        if (khaoSat?.loai !== LoaiKhaoSat.DANH_GIA_GIANG_VIEN) {
            return null;
        }
        // TODO Validate thong tin danh gia giang vien
        /**
         * 1. Check sinh vien co trong lop hoc phan khong
         * 2. Check giang vien co trong lop hoc phan khong
         */

        await this.validateThongTinDanhGianGiangVien(
            dto.giangVienSsoId,
            user.ssoId,
            dto.lopHocPhanId,
        );
        const thongTinSinhVienKhaoSat =
            await this.thongTinNguoiKhaoSatRepo.getOne({
                dotKhaoSatId: thongTinDot._id,
                ssoId: user.ssoId,
            });
        Object.assign(dto, {
            vaiTro: thongTinSinhVienKhaoSat.vaiTro,
            hoTen: thongTinSinhVienKhaoSat.fullname,
            userCode: thongTinSinhVienKhaoSat.username,
            userSsoId: thongTinSinhVienKhaoSat.ssoId,
        });

        const dicCauHoi: { [field: string]: CauHoiKhaoSat } = {};
        const dicLuaChon: { [field: string]: string } = {};
        const dicLuaChonHang: { [field: string]: string } = {};
        const dicLuaChonCot: { [field: string]: string } = {};
        khaoSat.danhSachKhoi.map((khoi) => {
            khoi.danhSachCauHoi.map((cauHoi) => {
                dicCauHoi[cauHoi._id] = cauHoi;
                cauHoi?.luaChon?.map((lc) => (dicLuaChon[lc._id] = lc.noiDung));
                cauHoi?.luaChonHang?.map(
                    (lc) => (dicLuaChonHang[lc._id] = lc.noiDung),
                );
                cauHoi?.luaChonCot?.map(
                    (lc) => (dicLuaChonCot[lc._id] = lc.noiDung),
                );
            });
        });
        dto.danhSachTraLoi = dto?.danhSachTraLoi?.map((traLoi) => {
            traLoi.listLuaChonBang = traLoi.listLuaChonBang?.map((lcBang) => {
                lcBang.textCot = dicLuaChonCot[lcBang.idCot];
                lcBang.textHang = dicLuaChonHang[lcBang.idHang];
                return lcBang;
            });
            traLoi.listLuaChon = traLoi?.listLuaChon?.map(
                (lc) => dicLuaChon[lc],
            );
            switch (mode) {
                case "create": {
                    switch (khaoSat.loai) {
                        case LoaiKhaoSat.DANH_GIA_GIANG_VIEN:
                        case LoaiKhaoSat.TRAC_NGIEM: {
                            const cauHoi = dicCauHoi[traLoi.idCauHoi];
                            switch (cauHoi.loai) {
                                case LoaiCauHoiKhaoSat.SINGLE_CHOICE:
                                case LoaiCauHoiKhaoSat.MULTIPLE_CHOICE: {
                                    const listTraLoi = [
                                        ...(traLoi?.listLuaChon ?? []),
                                    ];
                                    const listDapAn = cauHoi.luaChon
                                        .filter((op) => op.dung === true)
                                        .map((op) => op.noiDung);
                                    listTraLoi.sort();
                                    listDapAn.sort();
                                    traLoi.correct =
                                        listTraLoi.toString() ===
                                        listDapAn.toString();
                                    if (traLoi.correct) {
                                        traLoi.diem = cauHoi.diem;
                                    }
                                    break;
                                }
                                // TODO: Handle others cau hoi types
                            }
                            break;
                        }
                        // TODO: Handle others bieu mau types
                    }
                    break;
                }
            }
            return traLoi;
        });

        dto.answered = true;
        let cauTraLoi: CauTraLoiKhaoSat =
            await this.cauTraLoiKhaoSatRepo.getOne({
                lopHocPhanId: dto.lopHocPhanId,
                giangVienSsoId: dto.giangVienSsoId,
                userSsoId: user.ssoId,
                idDot: dto.idDot,
            });
        let taoMoi = false;
        switch (mode) {
            case "create": {
                if (!cauTraLoi) {
                    cauTraLoi = await this.cauTraLoiKhaoSatRepo.create(
                        dto as CreateDocument<CauTraLoiKhaoSat>,
                    );
                    taoMoi = true;
                } else {
                    cauTraLoi = await this.cauTraLoiKhaoSatRepo.updateOne(
                        {
                            lopHocPhanId: dto.lopHocPhanId,
                            giangVienSsoId: dto.giangVienSsoId,
                            userSsoId: user.ssoId,
                            idDot: dto.idDot,
                        },
                        dto as CreateDocument<CauTraLoiKhaoSat>,
                        {
                            upsert: true,
                        },
                    );
                }
                break;
            }
            case "save": {
                const { _id, ...update } = dto;
                cauTraLoi = await this.cauTraLoiKhaoSatRepo.updateById(
                    _id,
                    update,
                    {
                        new: true,
                    },
                );
                break;
            }
        }
        return cauTraLoi;
    }

    async existTraLoiLop(lopHocPhanId: string, userSsoId: string) {
        const existCauTraLoi = await this.cauTraLoiKhaoSatRepo.exists({
            userSsoId,
            lopHocPhanId,
        });
        return existCauTraLoi;
    }

    async exportThongTinDanhGiaGiangVienVien(
        idDot: string,
        condition: CauTraLoiKhaoSatCondition,
        query: GetManyQuery,
        idKhaoSat: string = null,
        res: Response,
        next: NextFunction,
    ) {
        try {
            Object.assign(condition, {
                idDot,
                answered: true,
            });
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

            let listBieuMaus: string[] = [];
            if (checkBieuMauDanhGiaClo) {
                if (idKhaoSat && idKhaoSat.length > 0) {
                    listBieuMaus = [idKhaoSat];
                    const khaoSat = await this.khaoSatRepo.getById(idKhaoSat);
                    thongTinDot.khaoSat = khaoSat as any;
                } else {
                    const conditionGetBieuMau = {
                        khaoSatChaId: thongTinDot.idKhaoSat,
                    };
                    listBieuMaus = await this.khaoSatRepo.distinct(
                        "_id",
                        conditionGetBieuMau,
                    );
                }
            }
            Object.assign(condition, {
                idKhaoSat: {
                    $in: [...listBieuMaus, thongTinDot.idKhaoSat],
                },
            });

            if (query?.sort) delete query.sort;
            query.enableDataPartition = false;
            const thongTinDanhSachCauTraLoi =
                await this.cauTraLoiKhaoSatRepo.getMany(
                    condition as any,
                    query,
                );
            const danhSachMaLopHocPhan = new Set<string>();

            thongTinDanhSachCauTraLoi.forEach((e) => {
                danhSachMaLopHocPhan.add(e.lopHocPhanId);
            });
            const mapThongTinGiangVien = thongTinDanhSachCauTraLoi.reduce(
                (pre, curr) => {
                    if (!curr.giangVienSsoId || pre[curr.giangVienSsoId]) {
                        return pre;
                    }
                    pre[curr.giangVienSsoId] = {
                        maDonVi: curr.maDonVi,
                        tenDonVi: curr.tenDonVi,
                    };
                    return pre;
                },
                {},
            );
            const mapLHPHP = thongTinDanhSachCauTraLoi.reduce((pre, curr) => {
                if (!curr.lopHocPhanId || pre[curr.lopHocPhanId]) {
                    return pre;
                }
                pre[curr.lopHocPhanId] = {
                    maLopHocPhan: curr.maLop || curr.lopHocPhanId,
                    hocPhan: {
                        ma: curr.maHocPhan,
                        ten: curr.tenHocPhan,
                    },
                    siSo: 0,
                };
                return pre;
            }, {});
            const mapDuLieuTheoGiangVien = thongTinDanhSachCauTraLoi.reduce<{
                [key: string]: {
                    maDonVi: string;
                    tenDonVi: string;
                    hoTenGiangVien: string;
                    maGiangVien: string;
                    maMonHoc: string;
                    tenMonHoc: string;
                    tenLopHocPhan: string;
                    danhSachCauTraLoi: CauTraLoiKhaoSat[];
                    siSo: number;
                };
            }>((pre, curr) => {
                if (!mapLHPHP[curr.lopHocPhanId]) {
                    return pre;
                }
                const hocPhan = mapLHPHP[curr.lopHocPhanId].hocPhan;
                const key = [curr.giangVienSsoId, hocPhan.ma]
                    .filter(Boolean)
                    .join("||");
                if (!pre[key])
                    pre[key] = {
                        ...mapThongTinGiangVien[curr.giangVienSsoId],
                        danhSachCauTraLoi: [],
                        maGiangVien: curr.maGiangVien,
                        hoTenGiangVien: curr.hoTenGiangVien,
                        maMonHoc: hocPhan.ma,
                        tenMonHoc: hocPhan.ten,
                        tenLopHocPhan:
                            mapLHPHP[curr.lopHocPhanId]?.maLopHocPhan,
                        siSo: 0,
                    };
                pre[key].danhSachCauTraLoi.push(curr);
                if (!mapLHPHP[curr.lopHocPhanId]?.has) {
                    pre[key].siSo += mapLHPHP[curr.lopHocPhanId].siSo;
                    Object.assign(mapLHPHP[curr.lopHocPhanId], {
                        has: true,
                    });
                }

                return pre;
            }, {});
            const dataJson = {};
            Object.values(mapDuLieuTheoGiangVien).forEach((e, i) => {
                const thongKeGianVien = this.thongKeKhaoSat(
                    e.danhSachCauTraLoi,
                    thongTinDot,
                );
                const { lastname, fullname, firstname } =
                    StringUtil.getNameComponent(e.hoTenGiangVien);
                const data = {
                    STT: i + 1,
                    "Mã giảng viên": e.maGiangVien,
                    "Họ đệm giảng viên": lastname,
                    "Tên giảng viên": firstname,
                    "Lớp học phần": e.tenLopHocPhan,
                    "Mã môn học": e.maMonHoc,
                    "Tên môn học": e.tenMonHoc,
                    "Sĩ số": e.siSo,
                    Khoa: e.tenDonVi,
                    ...this.formatThongTinKhaoSat(thongKeGianVien),
                };
                if (!dataJson[e.maDonVi]) {
                    dataJson[e.maDonVi] = [];
                }
                dataJson[e.maDonVi].push(data);
            });
            const workbook = xlsx.utils.book_new();
            Object.keys(dataJson).forEach((key) => {
                const worksheet = xlsx.utils.json_to_sheet(dataJson[key]);
                xlsx.utils.book_append_sheet(workbook, worksheet, key);
            });
            const buffer = await xlsx.write(workbook, { type: "buffer" });
            exportFileHelper(buffer, "thongKe", ExportType.XLSX, res);
        } catch (error) {
            next(error);
        }
    }

    private formatThongTinKhaoSat(thongKeKhoi: ThongKeKhoi[]) {
        const result = {};
        for (const khoi of thongKeKhoi) {
            const danhSachCauHoi = khoi.thongKeCauHoi;
            let i = 1; // Dem So cau trong khoi
            for (const cauHoi of danhSachCauHoi) {
                const noiDungCauHoi = cauHoi.noiDungCauHoi;
                const ketQua = cauHoi?.ketQua ?? [];
                const key = [`Câu ${i}: `, noiDungCauHoi]
                    .filter(Boolean)
                    .join("");
                if (
                    [
                        LoaiCauHoiKhaoSat.TEXT,
                        LoaiCauHoiKhaoSat.UPLOAD_FILE,
                        LoaiCauHoiKhaoSat.RENDER_INPUT,
                    ].includes(cauHoi.loai)
                ) {
                    result[key] = cauHoi?.soLuongTraLoi ?? 0;
                } else if (
                    [
                        LoaiCauHoiKhaoSat.NUMERIC_RANGE,
                        LoaiCauHoiKhaoSat.DROPDOWN_MENU,
                        LoaiCauHoiKhaoSat.SINGLE_CHOICE,
                        LoaiCauHoiKhaoSat.MULTIPLE_CHOICE,
                    ].includes(cauHoi.loai)
                ) {
                    for (const kq of ketQua) {
                        const keyLC = [
                            key,
                            kq?.noiDungLuaChon ?? kq?.giaTriTuyenTinh,
                        ]
                            .filter(Boolean)
                            .join(" - ");
                        result[keyLC] = kq?.soLuong ?? 0;
                    }
                } else if (
                    [
                        LoaiCauHoiKhaoSat.GRID_SINGLE_CHOICE,
                        LoaiCauHoiKhaoSat.GRID_MULTIPLE_CHOICE,
                    ].includes(cauHoi.loai)
                ) {
                    for (const kq of ketQua) {
                        const thongKeCot = kq?.thongKeCot || [];
                        for (const cot of thongKeCot) {
                            const keyLCG = [key, kq.noiDungHang, cot.noiDungCot]
                                .filter(Boolean)
                                .join(" - ");
                            result[keyLCG] = cot.soLuong;
                        }
                    }
                }
                i++;
            }
        }
        return result;
    }

    // Export thong ke theo giang vien, don vi (APD)
    async exportThongKeGiangVienAPD(
        u: User,
        idDot: string,
        giangVienSsoId: string,
        tenDonVi?: string,
        dotDanhGia?: DotKhaoSat,
        danhSachCauHoi?: CauHoiKhaoSat[],
        mapCauHoi?: any,
    ) {
        dotDanhGia =
            dotDanhGia ||
            (await this.dotKhaoSatRepo.getById(idDot, {
                population: [
                    {
                        path: "khaoSat",
                    },
                ],
            }));
        danhSachCauHoi =
            danhSachCauHoi ||
            [].concat(
                ...(dotDanhGia.khaoSat as KhaoSat).danhSachKhoi.map(
                    (khoi) => khoi.danhSachCauHoi,
                ),
            );
        mapCauHoi =
            mapCauHoi ||
            danhSachCauHoi.reduce(
                (map, cauHoi) => Object.assign(map, { [cauHoi._id]: cauHoi }),
                {},
            );
        const cauTraLoiBieuMau = await this.cauTraLoiKhaoSatRepo.getMany(
            {
                idDot,
                giangVienSsoId,
            },
            {
                enableDataPartition: false,
            },
        );
        const mapRes = {};
        const ngay = moment().format("DD/MM/YYYY");
        cauTraLoiBieuMau.map((tl) => {
            if (mapRes[tl.info.hocPhan.ma] === undefined) {
                const tieuChi = {};
                danhSachCauHoi.map((cauHoi, i) => {
                    Object.assign(tieuChi, {
                        [cauHoi.noiDungCauHoi]: {
                            stt: i + 1,
                            sum: 0,
                            total: 0,
                        },
                    });
                });
                mapRes[tl.maDonVi] = {
                    ngay,
                    hocKy: dotDanhGia?.maHocKy,
                    namHoc: "",
                    name: tl.info.giangVien.ten,
                    code: tl.info.giangVien.ma,
                    course: tl.info.hocPhan.ten,
                    khoa: tenDonVi,
                    num: 0,
                    tieuChi,
                    danhGiaSinhVien: [],
                };
            }
            mapRes[tl.info.hocPhan.ma].num += 1;
            tl.danhSachTraLoi.map((cauTraLoi) => {
                if (cauTraLoi.luaChonTuyenTinh !== undefined) {
                    mapRes[tl.info.hocPhan.ma].tieuChi[
                        mapCauHoi[cauTraLoi.idCauHoi].noiDungCauHoi
                    ].sum += cauTraLoi.luaChonTuyenTinh / 5;
                    mapRes[tl.info.hocPhan.ma].tieuChi[
                        mapCauHoi[cauTraLoi.idCauHoi].noiDungCauHoi
                    ].total += 1;
                } else if (cauTraLoi.traLoiText !== undefined) {
                    mapRes[tl.info.hocPhan.ma].danhGiaSinhVien.push(
                        cauTraLoi.traLoiText,
                    );
                }
            });
        });
        return Object.keys(mapRes).map((hocPhan) => {
            const filePath = path.join(
                __dirname,
                "../template/mau_thong_ke_giang_vien.docx",
            );
            const content = fs.readFileSync(filePath);

            const zip = new PizZip(content);
            const doc = new Docxtemplater(zip);
            const tieuChiFinal = Object.keys(mapRes[hocPhan].tieuChi)
                .map((tieuChiName) => {
                    return {
                        tieuChiName,
                        stt: mapRes[hocPhan].tieuChi[tieuChiName].stt,
                        avgScore:
                            Math.round(
                                (mapRes[hocPhan].tieuChi[tieuChiName].sum /
                                    mapRes[hocPhan].tieuChi[tieuChiName]
                                        .total) *
                                    500,
                            ) / 100,
                    };
                })
                .sort((a, b) => a.stt - b.stt);
            tieuChiFinal.pop();
            Object.assign(mapRes[hocPhan], {
                avg:
                    Math.round(
                        (tieuChiFinal.reduce((sum, tc) => {
                            if (isNaN(tc.avgScore) === false) {
                                sum += tc.avgScore / 5;
                            }
                            return sum;
                        }, 0) /
                            tieuChiFinal.filter(
                                (tc) => isNaN(tc.avgScore) === false,
                            ).length) *
                            500,
                    ) / 100,
            });
            tieuChiFinal.map((x) => {
                if (isNaN(x.avgScore)) {
                    x.avgScore = "" as any;
                }
            });
            mapRes[hocPhan].tieuChi = tieuChiFinal;
            mapRes[hocPhan].danhGiaSinhVien = mapRes[hocPhan].danhGiaSinhVien
                .filter((x) => x)
                .map((x: string, i: number) => {
                    return {
                        stt: i + 1,
                        binhLuan: x,
                    };
                });
            doc.render(mapRes[hocPhan]);
            const buffer = doc.getZip().generate({ type: "nodebuffer" });
            return {
                buffer,
                tenGiangVien: mapRes[hocPhan].name,
                tenHocPhan: mapRes[hocPhan].course,
            };
        });
    }

    async exportZipThongKeGiangVien(
        u: User,
        idDot: string,
        gvSsoId: string,
        res: Response,
        next: NextFunction,
    ) {
        try {
            const data = await this.exportThongKeGiangVienAPD(
                u,
                idDot,
                gvSsoId,
            );
            const zip = new Zip();
            data.map((b) => {
                zip.addFile(
                    `${b.tenGiangVien as string}-${b.tenHocPhan as string}.docx`,
                    b.buffer,
                );
            });
            res.setHeader(
                "Access-Control-Expose-Headers",
                "Content-Disposition",
            );
            res.setHeader("Content-Type", "application/zip");
            res.setHeader(
                "Content-Disposition",
                `filename="${StringUtil.removeAccents(
                    data?.[0]?.tenGiangVien as string,
                )
                    .split(" ")
                    .join("_")}.zip"`,
            );
            res.end(zip.toBuffer());
        } catch (error) {
            next(error);
        }
    }

    async exportThongKeBaoBaoDonViAll(
        u: User,
        idDot: string,
        res: Response,
        next: NextFunction,
    ) {
        try {
            const data = await this.exportAllAPD(idDot);
            const zip = new Zip();
            data.nhanVien.map((b) => {
                zip.addFile(
                    `nhan_vien/${b.maDv as string}/${b.tenGiangVien as string}-${b.tenHocPhan as string}.docx`,
                    b.buffer,
                );
            });
            data.toanKhoa.map((b) => {
                zip.addFile(`don_vi/${b.tenDonVi as string}.docx`, b.buffer);
            });
            res.setHeader(
                "Access-Control-Expose-Headers",
                "Content-Disposition",
            );
            res.setHeader("Content-Type", "application/zip");
            res.setHeader("Content-Disposition", `filename="${idDot})}.zip"`);
            res.end(zip.toBuffer());
        } catch (error) {
            next(error);
        }
    }

    async exportXuatBaoCaoTheoDonVi(
        idDot: string,
        u: User,
        res: Response,
        next: NextFunction,
    ) {
        try {
            const dsTraLoi = await this.cauTraLoiKhaoSatRepo.getMany(
                { idDot },
                {
                    select: {
                        idDonVi: 1,
                        maDonVi: 1,
                        tenDonVi: 1,
                    },
                    enableDataPartition: false,
                },
            );
            const dsDv = dsTraLoi.reduce((acc, curr) => {
                const idDonVi = curr.idDonVi || curr.maDonVi;
                if (!idDonVi || acc.find((x) => x._id === idDonVi)) {
                    return acc;
                }
                acc.push({
                    _id: idDonVi,
                    id: idDonVi,
                    ten: curr.tenDonVi || curr.maDonVi || idDonVi,
                });
                return acc;
            }, []);
            const idDonViFinal = dsDv.map((e) => e._id);
            const data = await this.exportThongKeDonViAPD(idDot, idDonViFinal);
            const zip = new Zip();
            data.nhanVien.map((b) => {
                zip.addFile(
                    `nhan_vien/${b.maDv as string}/${b.tenGiangVien as string}-${b.tenHocPhan as string}.docx`,
                    b.buffer,
                );
            });
            data.toanKhoa.map((b) => {
                zip.addFile(`don_vi/${b.tenDonVi as string}.docx`, b.buffer);
            });
            res.setHeader(
                "Access-Control-Expose-Headers",
                "Content-Disposition",
            );
            res.setHeader("Content-Type", "application/zip");
            res.setHeader("Content-Disposition", `filename="${idDot})}.zip"`);
            res.end(zip.toBuffer());
        } catch (error) {
            next(error);
        }
    }

    // async exportXuatBaoCaoTheoSinhVien(
    //     u: User,
    //     idDot: string,
    //     res: Response,
    //     next: NextFunction,
    // ) {
    //     try {
    //         const { data, data2 } = await this.exportSinhVienAPD(u, idDot);
    //         const zip = new Zip();
    //         zip.addFile("thong_ke_sinh_vien.xlsx", data);
    //         zip.addFile("thong_ke_sinh_vien_chi_tiet.xlsx", data2);
    //         res.setHeader(
    //             "Access-Control-Expose-Headers",
    //             "Content-Disposition",
    //         );
    //         res.setHeader("Content-Type", "application/zip");
    //         res.setHeader("Content-Disposition", `filename="${idDot})}.zip"`);
    //         res.end(zip.toBuffer());
    //     } catch (error) {
    //         next(error);
    //     }
    // }

    async exportThongKeDonViAPD(
        idDot: string,
        donVi: any[],
        dotDanhGia?: DotKhaoSat,
        danhSachCauHoi?: CauHoiKhaoSat[],
        mapCauHoi?: any,
    ) {
        const donViIds = (donVi || [])
            .map((e) => (typeof e === "string" ? e : e?._id || e?.id))
            .filter(Boolean);
        const donViNameMap = (donVi || []).reduce((map, dv) => {
            if (typeof dv === "string") {
                return map;
            }
            const id = dv?._id || dv?.id;
            if (id) {
                map[id] = dv?.ten || dv?.maDonVi || id;
            }
            return map;
        }, {});
        const condition: any = { idDot };
        if (donViIds.length > 0) {
            condition.idDonVi = { $in: donViIds };
        }
        const cauTraLoiBieuMauAll = await this.cauTraLoiKhaoSatRepo.getMany(
            condition,
            {
                enableDataPartition: false,
            },
        );
        const mapThongTinLopHocPhan = cauTraLoiBieuMauAll.reduce(
            (pre, curr) => {
                if (!curr.lopHocPhanId || pre[curr.lopHocPhanId]) {
                    return pre;
                }
                pre[curr.lopHocPhanId] = {
                    ma: curr.maHocPhan || curr.lopHocPhanId,
                    maHocPhan: curr.maHocPhan || curr.lopHocPhanId,
                    ten: curr.tenHocPhan || curr.maHocPhan || curr.lopHocPhanId,
                };
                return pre;
            },
            {},
        );
        const mapNv = {};
        const mapDv = { ...donViNameMap };
        const cauTraLoiBieuMau = {};
        cauTraLoiBieuMauAll.map((ctl) => {
            const idDonVi = ctl.idDonVi || ctl.maDonVi || "UNKNOWN";
            mapDv[idDonVi] =
                mapDv[idDonVi] || ctl.tenDonVi || ctl.maDonVi || idDonVi;
            if (ctl.maGiangVien) {
                mapNv[ctl.maGiangVien] = idDonVi;
            }
            cauTraLoiBieuMau[idDonVi] = cauTraLoiBieuMau[idDonVi] || {
                cauTraLoiBieuMau: [],
                soMon: new Set<string>(),
                soGiangVien: new Set<string>(),
            };
            cauTraLoiBieuMau[idDonVi].cauTraLoiBieuMau.push(ctl);
            cauTraLoiBieuMau[idDonVi].soMon.add(
                mapThongTinLopHocPhan[ctl.lopHocPhanId]?.ma ||
                    ctl.maHocPhan ||
                    ctl.lopHocPhanId,
            );
            cauTraLoiBieuMau[idDonVi].soGiangVien.add(
                ctl.maGiangVien || ctl.giangVienSsoId,
            );
        });
        dotDanhGia =
            dotDanhGia ||
            (await this.dotKhaoSatRepo.getById(idDot, {
                population: [
                    {
                        path: "khaoSat",
                    },
                ],
            }));
        danhSachCauHoi =
            danhSachCauHoi ||
            [].concat(
                ...(dotDanhGia.khaoSat as KhaoSat).danhSachKhoi.map(
                    (khoi) => khoi.danhSachCauHoi,
                ),
            );
        mapCauHoi =
            mapCauHoi ||
            danhSachCauHoi.reduce(
                (map, cauHoi) => Object.assign(map, { [cauHoi._id]: cauHoi }),
                {},
            );
        const toanKhoa = Object.keys(cauTraLoiBieuMau).map((idDonVi) => {
            const data = {
                tenDonVi: mapDv[idDonVi],
                mau: cauTraLoiBieuMau[idDonVi].cauTraLoiBieuMau.length,
                soMon: cauTraLoiBieuMau[idDonVi].soMon.size,
                soGiangVien: cauTraLoiBieuMau[idDonVi].soGiangVien.size,
                ky: dotDanhGia.maHocKy,
                namHoc: "",
            };
            const mapRes = {};
            cauTraLoiBieuMau[idDonVi].cauTraLoiBieuMau.map((cauTraLoi) => {
                cauTraLoi.danhSachTraLoi.map((tl) => {
                    mapRes[mapCauHoi[tl.idCauHoi].noiDungCauHoi] = mapRes[
                        mapCauHoi[tl.idCauHoi].noiDungCauHoi
                    ] || {
                        sum: 0,
                        total: 0,
                    };
                    if (tl.luaChonTuyenTinh !== undefined) {
                        mapRes[mapCauHoi[tl.idCauHoi].noiDungCauHoi].sum +=
                            tl.luaChonTuyenTinh / 5;
                        mapRes[mapCauHoi[tl.idCauHoi].noiDungCauHoi].total += 1;
                    }
                });
            });
            const tieuChi = Object.keys(mapRes).map((tieuChiName) => {
                return {
                    tieuChiName,
                    avgScore:
                        Math.round(
                            (mapRes[tieuChiName].sum /
                                mapRes[tieuChiName].total) *
                                500,
                        ) / 100,
                };
            });
            tieuChi.pop();
            tieuChi.map((x) => {
                if (isNaN(x.avgScore)) {
                    x.avgScore = "" as any;
                }
            });
            const avg =
                Math.round(
                    (tieuChi.reduce((sum, tc) => {
                        if (isNaN(tc.avgScore) === false) {
                            sum += tc.avgScore / 5;
                        }
                        return sum;
                    }, 0) /
                        tieuChi.filter((tc) => isNaN(tc.avgScore) === false)
                            .length) *
                        500,
                ) / 100;
            Object.assign(data, { tieuChi, avg });
            const filePath = path.join(
                __dirname,
                "../template/mau_thong_ke_khoa.docx",
            );
            const content = fs.readFileSync(filePath);
            const zip = new PizZip(content);
            const doc = new Docxtemplater(zip);
            doc.render(data);
            return {
                buffer: doc.getZip().generate({ type: "nodebuffer" }),
                tenDonVi: mapDv[idDonVi],
            };
        });
        const mapResGV = {};
        const ngay = moment().format("DD/MM/YYYY");
        cauTraLoiBieuMauAll.map((tl) => {
            const giangVienKey =
                tl.maGiangVien || tl.giangVienSsoId || "UNKNOWN_GIANG_VIEN";
            const maHocPhan =
                mapThongTinLopHocPhan[tl.lopHocPhanId]?.ma ||
                tl.maHocPhan ||
                tl.lopHocPhanId ||
                "UNKNOWN_HOC_PHAN";
            const donViKey =
                mapNv[giangVienKey] || tl.idDonVi || tl.maDonVi || "UNKNOWN";
            if (mapResGV[giangVienKey] === undefined) {
                mapResGV[giangVienKey] = {};
            }
            if (mapResGV[giangVienKey][maHocPhan] === undefined) {
                const tieuChi = {};
                danhSachCauHoi.map((cauHoi, i) => {
                    Object.assign(tieuChi, {
                        [cauHoi.noiDungCauHoi]: {
                            stt: i + 1,
                            sum: 0,
                            total: 0,
                        },
                    });
                });
                mapResGV[giangVienKey][maHocPhan] = {
                    ngay,
                    name: tl.hoTenGiangVien || tl.giangVienSsoId,
                    code: tl.maGiangVien || tl.giangVienSsoId,
                    hocKy: dotDanhGia.maHocKy,
                    namHoc: "",
                    course:
                        mapThongTinLopHocPhan[tl.lopHocPhanId]?.ten ||
                        tl.tenHocPhan ||
                        tl.maHocPhan,
                    khoa: mapDv[donViKey] || donViKey,
                    num: 0,
                    tieuChi,
                    danhGiaSinhVien: [],
                };
            }
            mapResGV[giangVienKey][maHocPhan].num += 1;
            tl.danhSachTraLoi.map((cauTraLoi) => {
                if (cauTraLoi.luaChonTuyenTinh !== undefined) {
                    mapResGV[giangVienKey][maHocPhan].tieuChi[
                        mapCauHoi[cauTraLoi.idCauHoi].noiDungCauHoi
                    ].sum += cauTraLoi.luaChonTuyenTinh / 5;
                    mapResGV[giangVienKey][maHocPhan].tieuChi[
                        mapCauHoi[cauTraLoi.idCauHoi].noiDungCauHoi
                    ].total += 1;
                } else if (cauTraLoi.traLoiText !== undefined) {
                    mapResGV[giangVienKey][maHocPhan].danhGiaSinhVien.push(
                        cauTraLoi.traLoiText,
                    );
                }
            });
        });
        const nhanVienBuffer = Object.keys(mapResGV).map((giangVien) => {
            return Object.keys(mapResGV[giangVien]).map((hocPhan) => {
                const filePath = path.join(
                    __dirname,
                    "../template/mau_thong_ke_giang_vien.docx",
                );
                const content = fs.readFileSync(filePath);
                const zip = new PizZip(content);
                const doc = new Docxtemplater(zip);
                const tieuChiFinal = Object.keys(
                    mapResGV[giangVien][hocPhan].tieuChi,
                )
                    .map((tieuChiName) => {
                        return {
                            tieuChiName,
                            stt: mapResGV[giangVien][hocPhan].tieuChi[
                                tieuChiName
                            ].stt,
                            avgScore:
                                Math.round(
                                    (mapResGV[giangVien][hocPhan].tieuChi[
                                        tieuChiName
                                    ].sum /
                                        mapResGV[giangVien][hocPhan].tieuChi[
                                            tieuChiName
                                        ].total) *
                                        500,
                                ) / 100,
                        };
                    })
                    .sort((a, b) => a.stt - b.stt);
                tieuChiFinal.pop();
                Object.assign(mapResGV[giangVien][hocPhan], {
                    avg:
                        Math.round(
                            (tieuChiFinal.reduce((sum, tc) => {
                                if (isNaN(tc.avgScore) === false) {
                                    sum += tc.avgScore / 5;
                                }
                                return sum;
                            }, 0) /
                                tieuChiFinal.filter(
                                    (tc) => isNaN(tc.avgScore) === false,
                                ).length) *
                                500,
                        ) / 100,
                });
                tieuChiFinal.map((x) => {
                    if (isNaN(x.avgScore)) {
                        x.avgScore = "" as any;
                    }
                });
                mapResGV[giangVien][hocPhan].tieuChi = tieuChiFinal;
                mapResGV[giangVien][hocPhan].danhGiaSinhVien = mapResGV[
                    giangVien
                ][hocPhan].danhGiaSinhVien
                    .filter((x) => x)
                    .map((x: string, i: number) => {
                        return {
                            stt: i + 1,
                            binhLuan: x,
                        };
                    });
                doc.render(mapResGV[giangVien][hocPhan]);
                const buffer = doc.getZip().generate({ type: "nodebuffer" });
                const donViKey = mapNv[giangVien] || "UNKNOWN";
                return {
                    buffer,
                    tenGiangVien: mapResGV[giangVien][hocPhan].name,
                    tenHocPhan: mapResGV[giangVien][hocPhan].course,
                    maDv: `${donViKey as string}_${(mapDv[donViKey] || "UNKNOWN") as string}`,
                };
            });
        });
        return {
            nhanVien: [].concat(...nhanVienBuffer),
            toanKhoa,
        };
    }

    async exportToanVien(idDot: string) {
        const cauTraLoiBieuMauAll = await this.cauTraLoiKhaoSatRepo.getMany(
            {
                idDot,
            },
            {
                enableDataPartition: false,
            },
        );
        const cauTraLoiBieuMau = {
            cauTraLoiBieuMau: [],
            soMon: new Set<string>(),
            soGiangVien: new Set<string>(),
        };
        cauTraLoiBieuMauAll.map((ctl) => {
            cauTraLoiBieuMau.cauTraLoiBieuMau.push(ctl);
            cauTraLoiBieuMau.soMon.add(ctl.maHocPhan || ctl.lopHocPhanId);
            cauTraLoiBieuMau.soGiangVien.add(
                ctl.giangVienSsoId || ctl.maGiangVien,
            );
        });
        const dotDanhGia = await this.dotKhaoSatRepo.getById(idDot, {
            population: [
                {
                    path: "khaoSat",
                },
            ],
        });
        const danhSachCauHoi = [].concat(
            ...(dotDanhGia.khaoSat as KhaoSat).danhSachKhoi.map(
                (khoi) => khoi.danhSachCauHoi,
            ),
        );
        const mapCauHoi = danhSachCauHoi.reduce(
            (map, cauHoi) => Object.assign(map, { [cauHoi._id]: cauHoi }),
            {},
        );
        const data = {
            tenDonVi: "Toàn viện",
            mau: cauTraLoiBieuMau.cauTraLoiBieuMau.length,
            soMon: cauTraLoiBieuMau.soMon.size,
            soGiangVien: cauTraLoiBieuMau.soGiangVien.size,
            ky: dotDanhGia.maHocKy,
            namHoc: "",
        };
        const mapRes = {};
        cauTraLoiBieuMau.cauTraLoiBieuMau.map((cauTraLoi) => {
            cauTraLoi.danhSachTraLoi.map((tl) => {
                mapRes[mapCauHoi[tl.idCauHoi].noiDungCauHoi] = mapRes[
                    mapCauHoi[tl.idCauHoi].noiDungCauHoi
                ] || {
                    sum: 0,
                    total: 0,
                };
                if (tl.luaChonTuyenTinh !== undefined) {
                    mapRes[mapCauHoi[tl.idCauHoi].noiDungCauHoi].sum +=
                        tl.luaChonTuyenTinh / 5;
                    mapRes[mapCauHoi[tl.idCauHoi].noiDungCauHoi].total += 1;
                }
            });
        });
        const tieuChi = Object.keys(mapRes).map((tieuChiName) => {
            return {
                tieuChiName,
                avgScore:
                    Math.round(
                        (mapRes[tieuChiName].sum / mapRes[tieuChiName].total) *
                            500,
                    ) / 100,
            };
        });
        tieuChi.pop();
        tieuChi.map((x) => {
            if (isNaN(x.avgScore)) {
                x.avgScore = "" as any;
            }
        });
        const avg =
            Math.round(
                (tieuChi.reduce((sum, tc) => {
                    if (isNaN(tc.avgScore) === false) {
                        sum += tc.avgScore / 5;
                    }
                    return sum;
                }, 0) /
                    tieuChi.filter((tc) => isNaN(tc.avgScore) === false)
                        .length) *
                    500,
            ) / 100;
        Object.assign(data, { tieuChi, avg });

        const filePath = path.join(
            __dirname,
            "../template/mau_thong_ke_khoa.docx",
        );
        const content = fs.readFileSync(filePath);
        const zip = new PizZip(content);
        const doc = new Docxtemplater(zip);
        doc.render(data);
        return doc.getZip().generate({ type: "nodebuffer" });
    }

    async exportXuatBaoCaoToanVien(
        u: User,
        idDot: string,
        res: Response,
        next: NextFunction,
    ) {
        try {
            const buffer = await this.exportToanVien(idDot);
            res.setHeader(
                "Access-Control-Expose-Headers",
                "Content-Disposition",
            );
            res.setHeader(
                "Content-Type",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            );
            res.setHeader(
                "Content-Disposition",
                "filename='export_toan_khoa.docx'",
            );
            res.end(buffer);
        } catch (error) {
            next(error);
        }
    }

    async exportAllAPD(idDot: string) {
        const dsTraLoi = await this.cauTraLoiKhaoSatRepo.getMany(
            { idDot },
            {
                select: {
                    idDonVi: 1,
                    maDonVi: 1,
                    tenDonVi: 1,
                },
                enableDataPartition: false,
            },
        );
        const donVi = dsTraLoi.reduce((acc, curr) => {
            const idDonVi = curr.idDonVi || curr.maDonVi;
            if (!idDonVi || acc.find((x) => x._id === idDonVi)) {
                return acc;
            }
            acc.push({
                _id: idDonVi,
                id: idDonVi,
                ten: curr.tenDonVi || curr.maDonVi || idDonVi,
            });
            return acc;
        }, []);
        return this.exportThongKeDonViAPD(idDot, donVi);
    }

    // async exportSinhVienAPD(idDot: string) {
    //     const dotDanhGiaGiangVien = await this.dotKhaoSatRepo.getById(idDot);
    //     const excel = fs.readFileSync(
    //         "src/modules/bieu-mau/service/danh-gia-giang-vien/assets/mau_thong_ke_sinh_vien.xlsx",
    //     );
    //     const template = new XlsxTemplate(excel);
    //     const sheetNumber = 1;

    //     const ssoIdSinhViens = await this.cauTraLoiKhaoSatRepo.distinct(
    //         "ssoIdSinhVien",
    //         { idDot },
    //     );
    //     const sinhVien = [];
    //         {
    //             ssoId: { $in: ssoIdSinhViens },
    //         },
    //         {
    //             population: [],
    //         },
    //     );
    //     const soLopTinChi = await this.odooClient
    //         .searchRead<OdooLopTinChi>(
    //             OdooTable.LOP_TIN_CHI,
    //             [
    //                 ["sinh_vien_ids", "in", sinhVien.map((sv) => sv.id)],
    //                 ["ky_nam_hoc_id", "=", dotDanhGiaGiangVien.idKyHoc],
    //             ],
    //             ["sinh_vien_ids"],
    //         )
    //         .then((res) =>
    //             res.reduce((map, lop) => {
    //                 lop.sinh_vien_ids.map((sv) => {
    //                     map[sv] = map[sv] || 0;
    //                     map[sv] += 1;
    //                 });
    //                 return map;
    //             }, {}),
    //         );
    //     const mapListHocPhan = await this.userMetadata
    //         .find({
    //             role: OdooUserRole.SINH_VIEN,
    //         })
    //         .select("odooInfo.lopTinChiList.info.hoc_phan code name")
    //         .then((res) =>
    //             res.reduce(
    //                 (map, sv) =>
    //                     Object.assign(map, {
    //                         [sv.code]: {
    //                             dsHp: sv.odooInfo.lopTinChiList.map(
    //                                 (lop) => lop.info.hoc_phan,
    //                             ),
    //                             hoTen: sv.name,
    //                         },
    //                     }),
    //                 {},
    //             ),
    //         );
    //     const cauTraLoiSinhVien = await this.cauTraLoiBieuMauModel.aggregate([
    //         { $match: { "info.idDotDanhGiaGiangVien": idDot } },
    //         {
    //             $group: {
    //                 _id: { hocPhan: "$info.hocPhan.ma", sv: "$userCode" },
    //                 timestamp: { $first: "$startedAt" },
    //                 tenSv: { $first: "$hoTen" },
    //                 tenHocPhan: { $first: "$info.hocPhan.ten" },
    //             },
    //         },
    //     ]);
    //     const soMonDanhGia = cauTraLoiSinhVien.reduce((map, x) => {
    //         if (mapListHocPhan[x._id.sv]?.dsHp !== undefined) {
    //             const index = mapListHocPhan[x._id.sv].dsHp.find(
    //                 (y) => y.code === x._id.hocPhan,
    //             );
    //             if (index > -1) {
    //                 mapListHocPhan[x._id.sv].splice(index, 1);
    //             }
    //         }
    //         map[x._id.sv] = map[x._id.sv] || 0;
    //         map[x._id.sv] += 1;
    //         return map;
    //     }, {});
    //     const mapLopHanhChinh = await this.odooClient
    //         .read<OdooLopHanhChinh>(
    //             OdooTable.LOP_HANH_CHINH,
    //             sinhVien
    //                 .map((sv) => sv.lop_hanh_chinh_id?.[0])
    //                 .filter((x) => x),
    //             ["ten_lop_hanh_chinh", "don_vi_id"],
    //         )
    //         .then((res) =>
    //             res.reduce((map, lop) => Object.assign(map, { [lop.id]: lop })),
    //         );
    //     const table = sinhVien
    //         .map((sv) => {
    //             const soMonDangKyHoc = soLopTinChi[sv.id];
    //             const soLop = soMonDanhGia[sv.ma_dinh_danh];
    //             const tyLe = (soLop / soMonDangKyHoc).toFixed(2);
    //             const khoa =
    //                 mapLopHanhChinh[sv.lop_hanh_chinh_id[0]].don_vi_id[1];
    //             const lop =
    //                 mapLopHanhChinh[sv.lop_hanh_chinh_id[0]].ten_lop_hanh_chinh;
    //             return {
    //                 maSinhVien: sv.ma_dinh_danh,
    //                 hoVaTen: sv.name,
    //                 khoa,
    //                 lop,
    //                 soMonDangKyHoc,
    //                 soLop,
    //                 tyLe,
    //                 diemDanhGia:
    //                     Math.round((soLop / soMonDangKyHoc) * 1000) / 100,
    //             };
    //         })
    //         .sort((a, b) => a.hoVaTen.localeCompare(b.hoVaTen))
    //         .map((x, i) => {
    //             Object.assign(x, { stt: i + 1, ghiChu: "" });
    //             return x;
    //         });
    //     const values = {
    //         hocKy: (dotDanhGiaGiangVien as any).kyHoc[0].ten_ky_nam_hoc,
    //         namHoc: (dotDanhGiaGiangVien as any).kyHoc[0].nam_hoc_id[1],
    //         table,
    //     };
    //     template.substitute(sheetNumber, values);
    //     const data = template.generate({ type: "nodebuffer" });
    //     const values2: any[] = cauTraLoiSinhVien.map((x) => {
    //         return {
    //             hoTen: x.tenSv,
    //             maSv: x._id.sv,
    //             hocPhan: x.tenHocPhan,
    //             maHp: x._id.hocPhan,
    //             daKhaiBao: "Rồi",
    //             timestamp: moment(x.timestamp).toLocaleString(),
    //         };
    //     });
    //     Object.keys(mapListHocPhan).map((code) => {
    //         mapListHocPhan[code].dsHp.map((hp) => {
    //             const result = {
    //                 hoTen: mapListHocPhan[code].hoTen,
    //                 maSv: code,
    //                 hocPhan: hp.name,
    //                 maHp: hp.code,
    //                 daKhaiBao: "Chưa",
    //             };
    //             values2.push(result);
    //         });
    //     });
    //     const excel2 = fs.readFileSync(
    //         "src/modules/bieu-mau/service/danh-gia-giang-vien/assets/mau_thong_ke_sinh_vien_2.xlsx",
    //     );
    //     const template2 = new XlsxTemplate(excel2);
    //     const sheetNumber2 = 1;
    //     template2.substitute(sheetNumber2, { data: values2 });
    //     const data2 = template2.generate({ type: "nodebuffer" });
    //     return { data, data2 };
    // }

    async dongBoDuLieuLopHocPhanToDGGV(idDotKhaoSat: string) {
        const allDanhSachDaDanhGia = await this.cauTraLoiKhaoSatRepo.getMany(
            {
                idDot: idDotKhaoSat,
                giangVienSsoId: { $exist: false },
            },
            {
                select: {
                    _id: 1,
                    lopHocPhanId: 1,
                },
            },
        );
        const lopHpIds = new Set<string>();
        allDanhSachDaDanhGia.forEach((e) => {
            if (e?.lopHocPhanId) {
                lopHpIds.add(e.lopHocPhanId);
            } else {
                console.log(e);
            }
        });
        for (const lopHocPhanId of [...lopHpIds]) {
            const danhSachGiangVien = await this.cauTraLoiKhaoSatRepo.getMany(
                {
                    lopHocPhanId,
                },
                {
                    select: {
                        giangVienSsoId: 1,
                        maGiangVien: 1,
                        hoTenGiangVien: 1,
                    },
                    enableDataPartition: false,
                },
            );
            const giangVien = danhSachGiangVien.find(
                (x) => x.giangVienSsoId || x.maGiangVien,
            );

            if (giangVien) {
                await this.cauTraLoiKhaoSatRepo.updateMany(
                    {
                        lopHocPhanId,
                    },
                    {
                        giangVienSsoId: giangVien?.giangVienSsoId,
                        maGiangVien: giangVien?.maGiangVien,
                        hoTenGiangVien: giangVien?.hoTenGiangVien,
                    },
                );
            }
        }
    }
}
