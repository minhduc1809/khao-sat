import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsInt, IsOptional, IsString, Max, Min } from "class-validator";

export class CleanupUnusedDto {
    @ApiProperty({ description: "Tên phân hệ", required: false })
    @IsOptional()
    @IsString()
    subsystem?: string;

    @ApiProperty({ description: "Năm", required: false, example: new Date().getFullYear() })
    @IsOptional()
    @IsInt()
    @Min(1970)
    @Max(3000)
    year?: number;

    @ApiProperty({ description: "Xóa thật hay chỉ thống kê", default: false })
    @IsOptional()
    @IsBoolean()
    dryRun?: boolean;

    @ApiProperty({ description: "Chỉ xóa object cũ hơn N phút", default: 60 })
    @IsOptional()
    @IsInt()
    @Min(0)
    olderThanMinutes?: number;
}


