export const EXAMPLE_OBJECT_ID = "6122a28d76bf76f61b98e303";

export enum DoiTuongKhaoSat {
    TAT_CA = "Tất cả",
    VAI_TRO = "Vai trò",
}

export enum ELoaiDoiTuongKhaoSat {
    USER = "User",
    ALL = "All",
    KHOA_SINH_VIEN = "KhoaSinhVien",
    KHOA = "Khoa",
    NGANH = "Nganh",
    LOP_HANH_CHINH = "LopHanhChinh",
    LOP_HOC_PHAN = "LopHocPhan",
}

export enum LoaiKhaoSat {
    KHAO_SAT = "Khảo sát",
    KHAO_SAT_LOP_TIN_CHI = "Khảo sát tiết học",
    CUOC_THI = "Cuộc thi",
    TRAC_NGIEM = "Trắc nghiệm",
    KHAI_BAO_Y_TE = "Khai báo y tế",
    DANH_GIA_GIANG_VIEN = "Đánh giá giảng viên",
    CHAM_DIEM_REN_LUYEN = "Chấm điểm rèn luyện",
    HOI_DONG_DE_TAI_NCKH = "Hội đồng đề tài nghiên cứu khoa học",
    CLO = "Đánh giá chuẩn đầu ra CLO",
    LOP_HOC_PHAN = "Khảo sát lớp học phần",
    SELF_ASSESSMENT_QUESTIONS = "Self Assessment Questions",
}

export enum LoaiCauHoiKhaoSat {
    SINGLE_CHOICE = "SingleChoice",
    MULTIPLE_CHOICE = "MultipleChoice",
    DROPDOWN_MENU = "DropdownMenu",
    GRID_SINGLE_CHOICE = "GridSingleChoice",
    GRID_MULTIPLE_CHOICE = "GridMultipleChoice",
    NUMERIC_RANGE = "NumericRange",
    TEXT = "Text",
    UPLOAD_FILE = "UploadFile",
    MINH_CHUNG = "diemMinhChung",
    HE_THONG = "diemHeThong",
    Numberinputrating = "Numberinputrating",
    RENDER_INPUT = "RenderInput",
}

export enum LoaiDiem {
    Numberinputrating = "Numberinputrating",
    MINH_CHUNG = "MinhChung",
    HE_THONG = "HeThong",
    RENDER_INPUT = "RenderInput",
}

export enum ThoiGianKhaoSat {
    CHUA_DIEN_RA = "CHUA_DIEN_RA",
    DANG_DIEN_RA = "DANG_DIEN_RA",
    DA_DIEN_RA = "DA_DIEN_RA",
}

export enum IdCauHoiKhaiBaoYTe {
    BENH_HIEN_TAI = "BENH_HIEN_TAI",
    DAU_HIEU_14_NGAY = "DAU_HIEU_14_NGAY",
    HOAT_DONG_14_NGAY = "HOAT_DONG_14_NGAY",
    QUOC_GIA_LANH_THO_14_NGAY = "QUOC_GIA_LANH_THO_14_NGAY",
}

export enum KhaoSatErrorCode {
    BAD_REQUEST_USER_NOT_ALLOWED = "BAD_REQUEST_USER_NOT_ALLOWED",
    KBYT_LIMIT_EXCEEDED = "KBYT_LIMIT_EXCEEDED",
    TRAC_NHIEM_LIMIT_EXCEEDED = "TRAC_NHIEM_LIMIT_EXCEEDED",
}

export enum IdCauTraLoiKhaiBaoYTe {
    CO = "CO",
    KHONG = "KHONG",
}

export enum ELoaiNguoiDung {
    User = "User",
    All = "All",
    EMPTY = "",
}

export enum VaiTroNguoiKhaoSat {
    NHAN_VIEN = "NHAN_VIEN",
    SINH_VIEN = "SINH_VIEN",
}

export enum KieuDuLieuThongTinNguoiKhaoSat {
    DATE = "Date",
    STRING = "String",
    NUMBER = "Number",
}

export enum NguoiTraLoi {
    CA_NHAN = "Sinh viên",
    CO_VAN_HOC_TAP = "Cố vấn học tập",
    PHONG_CTSV = "Phòng công tác sinh viên",
    BAN_CAN_SU = "Ban cán sự",
}

export enum LoaiDonViKhaoSat {
    ALL = "TOAN_TRUONG",
    DON_VI = "DON_VI",
}

export enum XepLoai {
    XUAT_SAC = "XUAT_SAC",
    TOT = "TOT",
    KHA = "KHA",
    TRUNG_BINH = "TRUNG_BINH",
    YEU = "YEU",
    KEM = "KEM",
}

export enum LoaiKhaoSatSuKien {
    DANG_KY = "DANG_KY",
    CHECK_IN = "CHECK_IN",
    CHECK_OUT = "CHECK_OUT",
}
