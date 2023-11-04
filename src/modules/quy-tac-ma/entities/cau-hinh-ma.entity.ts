import { Entity } from "@module/repository";
import { IsEnum, IsIn, IsOptional, IsString } from "class-validator";
import { LoaiCauHinhMa } from "../common/constant";

export class CauHinhMa {
    @IsEnum(LoaiCauHinhMa)
    loai: LoaiCauHinhMa;

    @IsString()
    @IsOptional()
    thuocTinh?: string;

    @IsIn(Object.values(Entity))
    @IsOptional()
    nguonLienKet?: string;

    @IsString()
    @IsOptional()
    khoaNgoaiLienKet?: string;

    @IsString()
    @IsOptional()
    khoaChinhLienKet?: string;

    @IsString()
    @IsOptional()
    thuocTinhLienKet?: string;

    @IsString()
    @IsOptional()
    hamSinh?: string;
}
