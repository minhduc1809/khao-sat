import { Prop, raw, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
    IsEnum,
    IsMongoId,
    IsNumber,
    IsOptional,
    IsString,
    ValidateNested,
} from "class-validator";
import * as mongoose from "mongoose";

import { BaseEntity } from "@common/interface/base-entity.interface";
import { TrangThaiPhieuDiem } from "@module/diem-ren-luyen-v2/common/constant";
import { VaiTroNguoiDungKhaoSat } from "@module/dot-khao-sat/common/dot.constant";
import { DotKhaoSatDocument } from "@module/dot-khao-sat/entities/dot-khao-sat.entity";
import { Entity } from "@module/repository";
import {
    PHIEU_DIEM_REN_LUYEN,
    SU_KIEN,
} from "@module/repository/common/entity";
import {
    EXAMPLE_OBJECT_ID,
    LoaiKhaoSatSuKien,
    NguoiTraLoi,
} from "../common/khao-sat.constant";
import { KhaoSatDocument } from "./khao-sat.entity";
import { NoiDungTraLoi, NoiDungTraLoiSchema } from "./noi-dung-tra-loi.entity";
import {
    ThongTinKhaiBaoDotKhaoSat,
    ThongTinKhaiBaoDotKhaoSatSchema,
} from "./thong-tin-khai-bao-dot-khao-sat.entity";

@Schema({
    collection: Entity.CAU_TRA_LOI_KHAO_SAT,
    timestamps: true,
    toJSON: { virtuals: true },
})
export class CauTraLoiKhaoSat implements BaseEntity {
    // @StrObjectId()
    _id: string;

    createdAt?: Date;

    updatedAt?: Date;

    @Prop({
        required: true,
        type: String,
        index: true,
    })
    @IsString()
    @ApiProperty({ example: EXAMPLE_OBJECT_ID })
    idKhaoSat: string;

    @Prop()
    externalTopicKey: string;

    khaoSat: KhaoSatDocument;

    @Prop({ type: String, ref: Entity.DOT_KHAO_SAT, index: true })
    @IsString()
    @IsOptional()
    @ApiProperty({ example: EXAMPLE_OBJECT_ID })
    idDot?: string | DotKhaoSatDocument;

    @Prop({ type: String, ref: Entity.DOT_CHAM_DIEM_REN_LUYEN, index: true })
    @IsString()
    @IsOptional()
    @ApiProperty({ example: EXAMPLE_OBJECT_ID })
    idDotChamDiemRenLuyen?: string | DotKhaoSatDocument;

    @IsString()
    @IsOptional()
    @Prop()
    hoTen: string;

    @IsString()
    @IsOptional()
    @Prop()
    email: string;

    @IsString()
    @IsOptional()
    @Prop()
    cmtCccd: string;

    @IsString()
    @IsOptional()
    @Prop()
    soDienThoai: string;

    @Prop({ index: true })
    userId?: string;

    @IsOptional()
    @IsString()
    @Prop({ index: true })
    userCode: string;

    @Prop({ index: true })
    userSsoId: string;

    @Prop({ index: true })
    @IsString()
    @IsOptional()
    ssoIdSinhVien: string;

    @Prop()
    @IsOptional()
    khoaHoc?: string;

    @Prop()
    @IsOptional()
    nganh?: string;

    @Prop()
    @IsOptional()
    khoa?: string;

    @Prop()
    @IsOptional()
    lopHanhChinh?: string;

    @Prop()
    @IsOptional()
    gioiTinh?: string;

    @Prop()
    @IsOptional()
    trangThaiSinhVien?: string;

    @Prop()
    @IsOptional()
    danToc?: string;

    @Prop()
    @IsString()
    @IsOptional()
    maDonVi?: string;

    @Prop()
    @IsString()
    @IsOptional()
    tenDonVi?: string;

    @Prop()
    @IsString()
    @IsOptional()
    idDonVi?: string;

    @Prop()
    @IsOptional()
    trangThaiLamViec?: string;

    // @Prop({ required: true })
    @Prop({ default: () => Date.now() })
    startedAt: Date;

    @Prop({ index: true })
    answered: boolean;

    @IsOptional()
    @Prop()
    tongDiem: number;

    @Prop({ default: () => false })
    saved: boolean;

    @Prop()
    finishedAt?: Date;

    @Prop()
    duration?: number;

    @ValidateNested({ each: true })
    @Type(() => NoiDungTraLoi)
    @Prop(raw([{ type: NoiDungTraLoiSchema }]))
    danhSachTraLoi: NoiDungTraLoi[];

    @Prop({ type: mongoose.Schema.Types.Mixed })
    info?: any;

    @IsNumber()
    @IsOptional()
    @Prop()
    duDoanSoNguoiThamDu: number;

    @IsEnum(VaiTroNguoiDungKhaoSat)
    @IsOptional()
    @Prop({ enum: Object.values(VaiTroNguoiDungKhaoSat), index: true })
    vaiTro: VaiTroNguoiDungKhaoSat;

    @Prop()
    totalCorrect: number;

    @IsString()
    @IsOptional()
    @Prop({
        type: mongoose.Schema.Types.ObjectId,
        ref: SU_KIEN,
    })
    @IsMongoId()
    idSuKien?: string;

    @IsEnum(LoaiKhaoSatSuKien)
    @IsOptional()
    @Prop({
        enum: Object.values(LoaiKhaoSatSuKien),
    })
    loaiKhaoSatSuKien?: LoaiKhaoSatSuKien;

    // Bo sung danh gia giang vien
    @IsString()
    @IsOptional()
    @Prop({ index: true })
    maHocPhan?: string;

    @IsString()
    @IsOptional()
    @Prop({})
    tenHocPhan?: string;

    @IsString()
    @IsOptional()
    @Prop({ index: true })
    maHocKy?: string;

    @IsString()
    @IsOptional()
    @Prop({})
    tenHocKy?: string;

    @IsString()
    @IsOptional()
    @Prop({ index: true })
    maLop?: string;

    @IsString()
    @IsOptional()
    @Prop({ index: true })
    lopHocPhanId?: string;

    @IsString()
    @IsOptional()
    @Prop({ index: true })
    giangVienSsoId?: string;

    @IsString()
    @IsOptional()
    @Prop({ index: true })
    maGiangVien?: string;

    @IsString()
    @IsOptional()
    @Prop()
    hoTenGiangVien?: string;

    @ValidateNested({ each: true })
    @Type(() => ThongTinKhaiBaoDotKhaoSat)
    @IsOptional()
    @Prop(raw([{ type: ThongTinKhaiBaoDotKhaoSatSchema }]))
    cauHinhKhaiBaoKhaoSat?: ThongTinKhaiBaoDotKhaoSat[];

    @IsEnum(NguoiTraLoi)
    @IsOptional()
    @Prop()
    nguoiTraLoi?: NguoiTraLoi;

    @IsMongoId()
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: PHIEU_DIEM_REN_LUYEN })
    @IsOptional()
    idPhieuDiem: mongoose.ObjectId | string;

    @IsEnum(TrangThaiPhieuDiem)
    @IsOptional()
    @Prop({
        enum: Object.values(TrangThaiPhieuDiem),
        default: TrangThaiPhieuDiem.CHUA_GUI,
    })
    trangThaiNopSV?: TrangThaiPhieuDiem;

    @IsEnum(TrangThaiPhieuDiem)
    @IsOptional()
    @Prop({
        enum: Object.values(TrangThaiPhieuDiem),
        default: TrangThaiPhieuDiem.CHUA_GUI,
    })
    trangThaiNopBCS?: TrangThaiPhieuDiem;

    @IsEnum(TrangThaiPhieuDiem)
    @IsOptional()
    @Prop({
        enum: Object.values(TrangThaiPhieuDiem),
        default: TrangThaiPhieuDiem.CHUA_GUI,
    })
    trangThaiNopCoVan?: TrangThaiPhieuDiem;

    @IsEnum(TrangThaiPhieuDiem)
    @IsOptional()
    @Prop({
        enum: Object.values(TrangThaiPhieuDiem),
        default: TrangThaiPhieuDiem.CHUA_GUI,
    })
    trangThaiPhongCTSV?: TrangThaiPhieuDiem;

    @IsNumber()
    @IsOptional()
    @Prop()
    diemPhongCTSV?: number;

    @IsString()
    @IsOptional()
    @Prop()
    thongTinPhanBienId?: string;
    // @IsEnum(XepLoai)
    // @IsOptional()
    // @Prop({
    //     enum: Object.values(XepLoai),
    // })
    // xepLoai?: XepLoai;

    @Prop()
    dataPartitionCode?: string;
}

export const CauTraLoiKhaoSatSchema =
    SchemaFactory.createForClass(CauTraLoiKhaoSat);
export type CauTraLoiKhaoSatDocument = CauTraLoiKhaoSat & mongoose.Document;

CauTraLoiKhaoSatSchema.virtual("khaoSat", {
    ref: Entity.KHAO_SAT,
    localField: "idKhaoSat",
    foreignField: "_id",
    justOne: true,
});

CauTraLoiKhaoSatSchema.index(
    { idSuKien: 1, userSsoId: 1, loaiKhaoSatSuKien: 1 },
    { name: "idx_suKien_user_loaiKhaoSat" },
);
