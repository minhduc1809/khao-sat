import { Document } from "mongoose";

export class DotKhaoSat {
    _id?: string;
    idKhaoSat?: string;
    maHocKy?: string;
    loai?: string;
    soLanTraLoiToiDa?: number;
    public?: boolean;
    kichHoat?: boolean;
    thoiGianBatDau?: Date;
    thoiGianKetThuc?: Date;
    dataPartitionCode?: string;
    userList?: any[];
    khaoSat?: any;
}

export type DotKhaoSatDocument = DotKhaoSat & Document;
