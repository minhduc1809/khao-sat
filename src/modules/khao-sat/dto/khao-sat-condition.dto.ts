import { IsOptional } from "class-validator";

export class KhaoSatConditionDto {
    @IsOptional()
    loai?: any;

    @IsOptional()
    tieuDe?: any;

    @IsOptional()
    moTa?: any;

    @IsOptional()
    thoiGianBatDau?: any;

    @IsOptional()
    thoiGianKetThuc?: any;

    @IsOptional()
    kichHoat?: any;

    @IsOptional()
    soPhutThucHien?: any;
}
