import { GetManyQuery, UpdateByIdQuery } from "@common/constant";
import { ApiError } from "@config/exception/api-error";
import { BaseService } from "@config/service/base.service";
import { TrangThaiPhieuDiem } from "@module/diem-ren-luyen-v2/common/constant";
import { DotChamDiemRenLuyenRepository } from "@module/diem-ren-luyen-v2/repositories/dot-cham-diem-ren-luyen/dot-cham-diem-ren-luyen-repository.interface";
import { PhieuDiemRenLuyenRepository } from "@module/diem-ren-luyen-v2/repositories/phieu-diem-ren-luyen/phieu-diem-ren-luyen-repository.interface";
import { VaiTroNguoiDungKhaoSat } from "@module/dot-khao-sat/common/dot.constant";
import { DotKhaoSatRepository } from "@module/dot-khao-sat/repository/dot-khao-sat-repository.interface";
import { ThongTinNguoiKhaoSatRepository } from "@module/dot-khao-sat/repository/thong-tin-nguoi-tham-gia-khao-sat-repository.interface";
import { Entity } from "@module/repository";
import {
    BaseQueryOption,
    CreateDocument,
} from "@module/repository/common/base-repository.interface";
import { InjectRepository } from "@module/repository/common/repository";
import { LoaiQR } from "@module/su-kien/sv-su-kien/common/sv-su-kien.constant";
import { SvSuKienRepository } from "@module/su-kien/sv-su-kien/repository/sv-su-kien.interface";
import { User } from "@module/user/entities/user.entity";
import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from "@nestjs/common";
import moment from "moment";
import {
    LoaiCauHoiKhaoSat,
    LoaiKhaoSat,
    LoaiKhaoSatSuKien,
    NguoiTraLoi,
} from "../common/khao-sat.constant";
import { CreateCauTraLoiKhaoSatPublicDto } from "../dto/cau-tra-loi-khao-sat-public.dto";
import { CreateCauTraLoiKhaoSat } from "../dto/create-cau-tra-loi-khao-sat.dto";
import { StartTracNghiemDto } from "../dto/start-trac-nghiem.dto";
import { UpdateCauTraLoiKhaoSaoDto } from "../dto/update-cau-tra-loi-khao-sat.dto";
import { CauHoiKhaoSat } from "../entities/cau-hoi-khao-sat.entity";
import { CauTraLoiKhaoSat } from "../entities/cau-tra-loi-khao-sat.entity";
import { CauTraLoiKhaoSatRepository } from "../repository/cau-tra-loi-khao-sat.interface";
import { KhaoSatRepository } from "../repository/khao-sat.interface";

@Injectable()
export class CauTraLoiKhaoSatService extends BaseService<
    CauTraLoiKhaoSat,
    CauTraLoiKhaoSatRepository
> {
    constructor(
        @InjectRepository(Entity.CAU_TRA_LOI_KHAO_SAT)
        private readonly cauTraLoiKhaoSatRepo: CauTraLoiKhaoSatRepository,
        @InjectRepository(Entity.KHAO_SAT)
        private readonly khaoSatRepo: KhaoSatRepository,
        @InjectRepository(Entity.DOT_KHAO_SAT)
        private readonly dotKhaoSatRepo: DotKhaoSatRepository,
        @InjectRepository(Entity.DOT_CHAM_DIEM_REN_LUYEN)
        private readonly dotChamDiemRenLuyenRepo: DotChamDiemRenLuyenRepository,
        @InjectRepository(Entity.PHIEU_DIEM_REN_LUYEN)
        private readonly phieuDiemRenLuyenRepo: PhieuDiemRenLuyenRepository,
        @InjectRepository(Entity.SV_SU_KIEN)
        private readonly svSuKienRepo: SvSuKienRepository,
        @InjectRepository(Entity.THONG_TIN_NGUOI_KHAO_SAT)
        private readonly thongTinNguoiKhaoSatRepo: ThongTinNguoiKhaoSatRepository,
    ) {
        super(cauTraLoiKhaoSatRepo);
    }

    async onModuleInit() {
        // await this.cauTraLoiModel.updateMany({ answered: { $exists: false } }, { $set: { answered: true } });
    }

    async getThongTinCauTraLoiMany(condition: any, query: GetManyQuery) {
        return this.cauTraLoiKhaoSatRepo.getMany(condition, query);
    }

    async traLoiQuiz(user: User, dto: CreateCauTraLoiKhaoSat) {
        dto.vaiTroNguoiKhaoSat = VaiTroNguoiDungKhaoSat.SINH_VIEN;
        return this.userTraLoi(user, dto, "create");
    }

    async userTraLoi(
        user: User,
        dto: CreateCauTraLoiKhaoSat,
        mode: "create" | "save",
    ) {
        const now = new Date();
        const hoTen =
            user.fullname ||
            [user.lastname, user.firstname].filter(Boolean).join(" ") ||
            user.username;
        const thongTinNguoiDung = {
            vaiTro: dto.vaiTroNguoiKhaoSat || VaiTroNguoiDungKhaoSat.SINH_VIEN,
            hoTen,
            code: user.username,
            ssoId: user.ssoId,
        };

        if (!thongTinNguoiDung.ssoId) {
            throw ApiError.BadRequest("error-thong-tin-nguoi-dung-not-found");
        }

        const khaoSat = await this.khaoSatRepo.getById(String(dto.idKhaoSat));
        Object.assign(dto, {
            vaiTro: thongTinNguoiDung.vaiTro,
            hoTen: thongTinNguoiDung.hoTen,
            userCode: thongTinNguoiDung.code,
            userSsoId: thongTinNguoiDung.ssoId,
        });
        switch (dto?.loaiKhaoSatSuKien) {
            case LoaiKhaoSatSuKien.CHECK_IN: {
                await this.svSuKienRepo.updateOne(
                    {
                        ssoId: dto.userSsoId,
                        idSuKien: dto.idSuKien,
                        loaiQR: LoaiQR.THAM_GIA,
                    },
                    {
                        isLamKhaoSatCheckIn: true,
                    },
                );
                break;
            }
            case LoaiKhaoSatSuKien.CHECK_OUT: {
                await this.svSuKienRepo.updateOne(
                    {
                        ssoId: dto.userSsoId,
                        idSuKien: dto.idSuKien,
                        loaiQR: LoaiQR.THAM_GIA,
                    },
                    {
                        isLamKhaoSatCheckOut: true,
                    },
                );
                break;
            }
            case LoaiKhaoSatSuKien.DANG_KY: {
                await this.svSuKienRepo.updateOne(
                    {
                        ssoId: dto.userSsoId,
                        idSuKien: dto.idSuKien,
                        loaiQR: LoaiQR.DANG_KY,
                    },
                    {
                        isLamKhaoSatDangKy: true,
                    },
                );
                break;
            }
        }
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
        dto.danhSachTraLoi = dto.danhSachTraLoi.map((traLoi) => {
            traLoi.listLuaChonBang = traLoi.listLuaChonBang?.map((lcBang) => {
                lcBang.textCot = dicLuaChonCot[lcBang.idCot];
                lcBang.textHang = dicLuaChonHang[lcBang.idHang];
                return lcBang;
            });
            traLoi.listLuaChon = traLoi.listLuaChon?.map(
                (lc) => dicLuaChon[lc],
            );
            switch (mode) {
                case "create": {
                    switch (khaoSat.loai) {
                        case LoaiKhaoSat.CUOC_THI:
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
                                    traLoi.diem = traLoi.correct
                                        ? (cauHoi.diem ??
                                          cauHoi.diemMacDinh ??
                                          0)
                                        : 0;
                                    break;
                                }
                            }
                            break;
                        }
                    }
                    break;
                }
            }
            return traLoi;
        });
        switch (khaoSat.loai) {
            case LoaiKhaoSat.DANH_GIA_GIANG_VIEN: {
                dto.answered = true;
                switch (mode) {
                    case "create": {
                        await this.thongTinNguoiKhaoSatRepo.updateOne(
                            { ssoId: dto.userSsoId, dotKhaoSatId: dto.idDot },
                            { daTraLoi: true },
                        );
                        return this.cauTraLoiKhaoSatRepo.create(
                            dto as CreateDocument<CauTraLoiKhaoSat>,
                        );
                    }
                    case "save": {
                        const { _id, ...update } = dto;
                        await this.thongTinNguoiKhaoSatRepo.updateOne(
                            { ssoId: dto.userSsoId, dotKhaoSatId: dto.idDot },
                            { daTraLoi: true },
                        );
                        return this.cauTraLoiKhaoSatRepo.updateById(
                            _id,
                            update,
                            { new: true },
                        );
                    }
                }
            }
            case LoaiKhaoSat.CUOC_THI:
            case LoaiKhaoSat.TRAC_NGIEM: {
                const answer = await this.cauTraLoiKhaoSatRepo.getOne({
                    idKhaoSat: dto.idKhaoSat,
                    idDot: dto.idDot,
                    userSsoId: user.ssoId,
                    answered: false,
                });
                if (answer) {
                    Object.assign(answer, dto);
                    switch (mode) {
                        case "create": {
                            answer.finishedAt = now;
                            answer.answered = true;
                            answer.duration = moment(now).diff(
                                answer.startedAt,
                                "second",
                            );
                            answer.totalCorrect = dto.danhSachTraLoi.reduce(
                                (total, traLoi) => {
                                    return (
                                        total +
                                        (traLoi.correct === true ? 1 : 0)
                                    );
                                },
                                0,
                            );
                            answer.tongDiem = dto.danhSachTraLoi.reduce(
                                (total, traLoi) => {
                                    return total + (traLoi?.diem ?? 0);
                                },
                                0,
                            );
                            break;
                        }
                        case "save": {
                            answer.saved = true;
                            break;
                        }
                    }
                    await this.thongTinNguoiKhaoSatRepo.updateOne(
                        { ssoId: dto.userSsoId, dotKhaoSatId: dto.idDot },
                        { daTraLoi: true },
                    );
                    return this.cauTraLoiKhaoSatRepo.updateById(
                        answer._id,
                        answer,
                    );
                } else {
                    switch (mode) {
                        case "create": {
                            dto.finishedAt = now;
                            dto.answered = true;
                            dto.duration = moment(now).diff(
                                dto.startedAt,
                                "second",
                            );
                            Object.assign(dto, {
                                totalCorrect: dto.danhSachTraLoi.reduce(
                                    (total, traLoi) => {
                                        return (
                                            total +
                                            (traLoi.correct === true ? 1 : 0)
                                        );
                                    },
                                    0,
                                ),
                                tongDiem: dto.danhSachTraLoi.reduce(
                                    (total, traLoi) => {
                                        return total + (traLoi?.diem ?? 0);
                                    },
                                    0,
                                ),
                            });
                            break;
                        }
                        case "save": {
                            answer.saved = true;
                            break;
                        }
                    }
                    await this.thongTinNguoiKhaoSatRepo.updateOne(
                        { ssoId: dto.userSsoId, dotKhaoSatId: dto.idDot },
                        { daTraLoi: true },
                    );
                    return this.cauTraLoiKhaoSatRepo.create(
                        dto as CreateDocument<CauTraLoiKhaoSat>,
                    );
                }
            }
            case LoaiKhaoSat.HOI_DONG_DE_TAI_NCKH: {
                const condition = {
                    idKhaoSat: dto.idKhaoSat,
                    userId: user.username,
                    thongTinPhanBienId: dto.thongTinPhanBienId,
                };
                return this.cauTraLoiKhaoSatRepo.updateOne(condition, dto, {
                    new: true,
                    upsert: true,
                });
            }
            default: {
                const condition = {
                    idKhaoSat: dto.idKhaoSat,
                    userId: user.username,
                };
                if (dto.loaiKhaoSatSuKien) {
                    Object.assign(condition, {
                        loaiKhaoSatSuKien: dto.loaiKhaoSatSuKien,
                    });
                }
                if (dto.idDot) {
                    Object.assign(condition, { idDot: dto.idDot });
                }
                if (dto.externalTopicKey) {
                    Object.assign(condition, {
                        externalTopicKey: dto.externalTopicKey,
                    });
                }
                await this.thongTinNguoiKhaoSatRepo.updateOne(
                    { ssoId: dto.userSsoId, dotKhaoSatId: dto.idDot },
                    { daTraLoi: true },
                );
                return this.cauTraLoiKhaoSatRepo.updateOne(condition, dto, {
                    new: true,
                    upsert: true,
                });
            }
        }
    }

    async updateById(
        user: User,
        id: string,
        update: UpdateCauTraLoiKhaoSaoDto,
        query?: UpdateByIdQuery & BaseQueryOption<unknown>,
    ): Promise<CauTraLoiKhaoSat> {
        return this.cauTraLoiKhaoSatRepo.updateById(id, update, query);
    }

    async userCreate(
        u: User,
        dto: CreateCauTraLoiKhaoSat,
        mode: "create" | "save" = "create",
    ) {
        const khaoSat = await this.khaoSatRepo.getById(String(dto.idKhaoSat));
        if (khaoSat?.loai === LoaiKhaoSat.CHAM_DIEM_REN_LUYEN) {
            if (!dto.idDotChamDiemRenLuyen) {
                return null;
            }
            const dotChamDiem = await this.dotChamDiemRenLuyenRepo.getById(
                String(dto.idDotChamDiemRenLuyen),
            );
            if (!dotChamDiem) {
                throw new NotFoundException("Đợt chấm điểm không tồn tại");
            }

            if (dto.nguoiTraLoi === NguoiTraLoi.CA_NHAN) {
                dto.ssoIdSinhVien = u.ssoId;
                const phieuDiem = await this.phieuDiemRenLuyenRepo.getOne({
                    ssoId: u.ssoId,
                    dotChamDiemId: dto.idDotChamDiemRenLuyen,
                });
                if (!phieuDiem) {
                    throw new BadRequestException(
                        "Bạn không nằm trong danh sách sinh viên của đợt chấm điểm, vui lòng kiểm tra lại",
                    );
                }
                if (phieuDiem.trangThaiNopSV === TrangThaiPhieuDiem.DA_GUI) {
                    throw new BadRequestException(
                        "Sinh viên đã nộp phiếu điểm, vui lòng kiểm tra lại",
                    );
                }
                dto.idPhieuDiem = phieuDiem._id;
            } else {
                const phieuDiem = await this.phieuDiemRenLuyenRepo.getOne({
                    ssoId: dto.ssoIdSinhVien,
                    dotChamDiemId: dto.idDotChamDiemRenLuyen,
                    // trangThaiNopSV: {
                    //     $in: [
                    //         TrangThaiPhieuDiem.DA_GUI,
                    //         TrangThaiPhieuDiem.LUU,
                    //     ],
                    // },
                });

                if (!phieuDiem) {
                    throw new BadRequestException(
                        "Sinh viên chưa chấm điểm, vui lòng thử lại",
                    );
                }
                dto.idPhieuDiem = phieuDiem._id;
            }
            Object.assign(dto, {
                vaiTro: dto.nguoiTraLoi,
                hoTen:
                    u.fullname ||
                    [u.lastname, u.firstname].filter((x) => x).join(" "),
                userCode: u?.username,
                userSsoId: u?.ssoId,
            });

            dto.answered = true;
            if (dto.trangThaiNopCoVan === TrangThaiPhieuDiem.DA_GUI) {
                dto.diemPhongCTSV = 0;
                const listId = [];
                khaoSat?.danhSachKhoi?.forEach((khoi) => {
                    khoi.danhSachCauHoi.forEach((cauHoi) => {
                        if (
                            cauHoi.loai !== LoaiCauHoiKhaoSat.MINH_CHUNG &&
                            cauHoi.loai !== LoaiCauHoiKhaoSat.HE_THONG
                        ) {
                            listId.push(String(cauHoi._id));
                        }
                    });
                });
                for (const traLoi of dto.danhSachTraLoi) {
                    if (listId.includes(String(traLoi.idCauHoi))) {
                        const diemTraLoi = Number(traLoi.traLoiText || 0);
                        dto.diemPhongCTSV += diemTraLoi;
                    }
                }
                // const score = dto.diemPhongCTSV;
                // if (score >= 90) {
                //     dto.xepLoai = XepLoai.XUAT_SAC;
                // } else if (score >= 80) {
                //     dto.xepLoai = XepLoai.TOT;
                // } else if (score >= 65) {
                //     dto.xepLoai = XepLoai.KHA;
                // } else if (score >= 50) {
                //     dto.xepLoai = XepLoai.TRUNG_BINH;
                // } else if (score >= 35) {
                //     dto.xepLoai = XepLoai.YEU;
                // } else {
                //     dto.xepLoai = XepLoai.KEM;
                // }
            }

            const checkExist = await this.cauTraLoiKhaoSatRepo.getOne({
                ssoIdSinhVien: dto.ssoIdSinhVien,
                userSsoId: u.ssoId,
                idDotChamDiemRenLuyen: dto.idDotChamDiemRenLuyen,
                nguoiTraLoi: dto.nguoiTraLoi,
            });
            const updateTrangThai = async () => {
                const filter = {
                    ssoId: dto.ssoIdSinhVien,
                    dotChamDiemId: dto.idDotChamDiemRenLuyen,
                };

                const updateData: any = {};

                switch (dto.nguoiTraLoi) {
                    case NguoiTraLoi.CA_NHAN:
                        updateData.trangThaiNopSV = dto.trangThaiNopSV;
                        break;
                    case NguoiTraLoi.BAN_CAN_SU:
                        updateData.trangThaiNopBCS = dto.trangThaiNopBCS;
                        break;
                    case NguoiTraLoi.CO_VAN_HOC_TAP:
                        updateData.trangThaiNopCoVan = dto.trangThaiNopCoVan;
                        break;
                    case NguoiTraLoi.PHONG_CTSV:
                        updateData.trangThaiPhongCTSV = dto.trangThaiPhongCTSV;
                        break;
                }

                await this.phieuDiemRenLuyenRepo.updateOne(filter, updateData);
            };

            let res;
            if (!checkExist) {
                res = await this.cauTraLoiKhaoSatRepo.create(
                    dto as CreateDocument<CauTraLoiKhaoSat>,
                );
            } else {
                res = await this.cauTraLoiKhaoSatRepo.updateById(
                    checkExist._id,
                    dto,
                    { new: true },
                );
            }

            await updateTrangThai();
            return res;
        }
        if (khaoSat.loai === LoaiKhaoSat.SELF_ASSESSMENT_QUESTIONS) {
            const dicCauHoi: { [field: string]: CauHoiKhaoSat } = {};
            const dicLuaChon: { [field: string]: string } = {};
            const dicLuaChonHang: { [field: string]: string } = {};
            const dicLuaChonCot: { [field: string]: string } = {};
            khaoSat.danhSachKhoi.map((khoi) => {
                khoi.danhSachCauHoi.map((cauHoi) => {
                    dicCauHoi[cauHoi._id] = cauHoi;
                    cauHoi?.luaChon?.map(
                        (lc) => (dicLuaChon[lc._id] = lc.noiDung),
                    );
                    cauHoi?.luaChonHang?.map(
                        (lc) => (dicLuaChonHang[lc._id] = lc.noiDung),
                    );
                    cauHoi?.luaChonCot?.map(
                        (lc) => (dicLuaChonCot[lc._id] = lc.noiDung),
                    );
                });
            });
            dto.danhSachTraLoi = dto.danhSachTraLoi.map((traLoi) => {
                traLoi.listLuaChonBang = traLoi.listLuaChonBang?.map(
                    (lcBang) => {
                        lcBang.textCot = dicLuaChonCot[lcBang.idCot];
                        lcBang.textHang = dicLuaChonHang[lcBang.idHang];
                        return lcBang;
                    },
                );
                traLoi.listLuaChon = traLoi.listLuaChon?.map(
                    (lc) => dicLuaChon[lc],
                );
                switch (mode) {
                    case "create": {
                        switch (khaoSat.loai) {
                            case LoaiKhaoSat.CUOC_THI:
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
                                        traLoi.diem = traLoi.correct
                                            ? (cauHoi.diem ??
                                              cauHoi.diemMacDinh ??
                                              0)
                                            : 0;
                                        break;
                                    }
                                }
                                break;
                            }
                        }
                        break;
                    }
                }
                return traLoi;
            });
            return await this.cauTraLoiKhaoSatRepo.create(
                dto as CreateDocument<CauTraLoiKhaoSat>,
            );
        }

        if (!dto.idDot && !dto.idSuKien) {
            return null;
        }

        const date = new Date();
        const thongTinDot = await this.dotKhaoSatRepo.getOne(
            {
                _id: dto.idDot as string,
                kichHoat: true,
                thoiGianBatDau: {
                    $lte: date,
                },
                thoiGianKetThuc: {
                    $gte: date,
                },
            },
            { select: { userList: 0 } },
        );
        if (!thongTinDot && !dto.idSuKien) {
            throw ApiError.BadRequest("error-dot-khao-sat-not-found");
        }
        return this.userTraLoi(u, dto, mode);
    }

    async userGetCauTraLoi(u: User, idKhaoSat: string, idDot: string) {
        const thongTinKhaoSat = await this.khaoSatRepo.distinct("_id", {
            khaoSatChaId: idKhaoSat,
        });
        const data = await this.cauTraLoiKhaoSatRepo.getMany({
            userSsoId: u.ssoId,
            idKhaoSat: {
                $in: [...thongTinKhaoSat, idKhaoSat],
            },
            idDot,
        });
        return data;
    }

    async userGetCauTraLoiKhaoSatSK(
        idSuKien: string,
        loaiKhaoSatSuKien: LoaiKhaoSatSuKien,
        userSsoId: string,
    ) {
        const data = await this.cauTraLoiKhaoSatRepo.getOne({
            userSsoId,
            loaiKhaoSatSuKien,
            idSuKien,
        });
        return data;
    }

    async getBieuMauIdDaTraLoi(
        u: User,
        params: {
            loai?: LoaiKhaoSat;
        },
    ): Promise<string[]> {
        const userId = u.username;
        const conditions = { userId };
        const { loai } = params;
        if (loai !== undefined) {
            Object.assign(conditions, { loai });
        }
        const data = await this.cauTraLoiKhaoSatRepo.distinct("idKhaoSat", {
            userId,
        });
        return data as string[];
    }

    async startTracNghiem(
        user: User,
        dto: StartTracNghiemDto,
    ): Promise<CauTraLoiKhaoSat> {
        // await this.dotKhaoSatRepo.validateAccessUser(user, { _id: dto.idDot });
        const [khaoSat, dot] = await Promise.all([
            this.khaoSatRepo.getById(String(dto.idKhaoSat)),
            this.dotKhaoSatRepo.getById(String(dto.idDot)),
        ]);
        if (!khaoSat) {
            throw new NotFoundException("Không tìm thấy biểu mẫu");
        }
        if (
            khaoSat.loai !== LoaiKhaoSat.TRAC_NGIEM &&
            khaoSat.loai !== LoaiKhaoSat.CUOC_THI
        ) {
            throw new BadRequestException();
        }

        const soLuotDaTraLoi = await this.cauTraLoiKhaoSatRepo.count({
            idKhaoSat: dto.idKhaoSat,
            idDot: dto.idDot,
            userSsoId: user.ssoId,
            answered: true,
        });

        if (soLuotDaTraLoi >= dot.soLanTraLoiToiDa) {
            throw ApiError.BadRequest("error-trac-nghiem-limit-exceeded");
        }

        let exists = await this.cauTraLoiKhaoSatRepo.getOne(
            {
                idKhaoSat: dto.idKhaoSat,
                idDot: dto.idDot,
                userSsoId: user.ssoId,
                answered: false,
            },
            {
                select: {
                    "danhSachTraLoi.correct": 0,
                    totalCorrect: 0,
                },
            },
        );

        if (!exists) {
            exists = await this.cauTraLoiKhaoSatRepo.save({
                idKhaoSat: dto.idKhaoSat,
                idDot: dto.idDot,
                userSsoId: user.ssoId,
                startedAt: new Date(),
                answered: false,
                saved: false,
            } as CauTraLoiKhaoSat);
        }
        Object.assign(exists, {
            soLuotDaTraLoi,
            soLuotTraLoiToiDa: dot?.soLanTraLoiToiDa,
        });
        return exists;
    }

    async getDotKhaoSatPublic(idDot: string) {
        return this.dotKhaoSatRepo.getOne({ _id: idDot, public: true });
    }

    async userCreatePublic(
        dto: CreateCauTraLoiKhaoSatPublicDto,
        mode: "create" | "save" = "create",
    ) {
        const now = new Date();
        if (!dto.idDot) {
            return null;
        }
        // if (!dto.email) {
        //     return null;
        // }
        const date = new Date();
        const thongTinDot = await this.dotKhaoSatRepo.getOne(
            {
                _id: dto.idDot as string,
                kichHoat: true,
                thoiGianBatDau: {
                    $lte: date,
                },
                thoiGianKetThuc: {
                    $gte: date,
                },
            },
            { select: { userList: 0, dataPartitionCode: 1 } },
        );
        if (!thongTinDot) {
            throw ApiError.BadRequest("error-dot-khao-sat-not-found");
        }
        const khaoSat = await this.khaoSatRepo.getById(String(dto.idKhaoSat));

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
        dto.dataPartitionCode = thongTinDot.dataPartitionCode;
        dto.danhSachTraLoi = dto.danhSachTraLoi.map((traLoi) => {
            traLoi.listLuaChonBang = traLoi.listLuaChonBang?.map((lcBang) => {
                lcBang.textCot = dicLuaChonCot[lcBang.idCot];
                lcBang.textHang = dicLuaChonHang[lcBang.idHang];
                return lcBang;
            });
            traLoi.listLuaChon = traLoi.listLuaChon?.map(
                (lc) => dicLuaChon[lc],
            );
            switch (mode) {
                case "create": {
                    switch (khaoSat.loai) {
                        case LoaiKhaoSat.CUOC_THI:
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
        const condition = {};
        if (dto?.email) {
            Object.assign(condition, { email: dto.email });
        }

        if (dto?.cmtCccd) {
            Object.assign(condition, { cmtCccd: dto.cmtCccd });
        }
        switch (khaoSat.loai) {
            case LoaiKhaoSat.CUOC_THI:
            case LoaiKhaoSat.TRAC_NGIEM: {
                const answer = await this.cauTraLoiKhaoSatRepo.getOne({
                    idKhaoSat: dto.idKhaoSat,
                    idDot: dto.idDot,
                    ...condition,
                    answered: false,
                });
                if (answer) {
                    Object.assign(answer, dto);
                    switch (mode) {
                        case "create": {
                            answer.finishedAt = now;
                            answer.answered = true;
                            answer.duration = moment(now).diff(
                                answer.startedAt,
                                "second",
                            );

                            Object.assign(answer, {
                                totalCorrect: dto.danhSachTraLoi.reduce(
                                    (total, traLoi) => {
                                        return (
                                            total +
                                            (traLoi.correct === true ? 1 : 0)
                                        );
                                    },
                                    0,
                                ),
                                tongDiem: dto.danhSachTraLoi.reduce(
                                    (total, traLoi) => {
                                        return total + traLoi.diem;
                                    },
                                    0,
                                ),
                            });
                            break;
                        }
                        case "save": {
                            answer.saved = true;
                            break;
                        }
                    }
                    return this.cauTraLoiKhaoSatRepo.updateById(
                        answer._id,
                        answer,
                    );
                } else {
                    return null;
                }
            }
            default: {
                return this.cauTraLoiKhaoSatRepo.create(
                    dto as CreateDocument<CauTraLoiKhaoSat>,
                );
            }
        }
    }

    async dongBoDuLieuDanhGiaLopHocPhanChoDanhGiaGiangVien(idDot: string) {
        const dataCauTraLoiDot = await this.cauTraLoiKhaoSatRepo.getMany({
            idDot,
        });
        return dataCauTraLoiDot.length > 0;
    }
}
