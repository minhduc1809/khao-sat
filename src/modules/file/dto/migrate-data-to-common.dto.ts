import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsInt, IsOptional, IsString, Max, Min } from "class-validator";

export class MigrateDataToCommonDto {
    @ApiProperty({ required: false, description: "Danh sách fileId cần migrate; nếu rỗng sẽ lấy theo query/điều kiện khác" })
    @IsOptional()
    @IsArray()
    fileIds?: string[];

    @ApiProperty({ description: "Tên phân hệ nguồn (Riêng)" })
    @IsString()
    subsystem: string;

    @ApiProperty({ description: "Năm lưu trữ" })
    @IsInt()
    @Min(1970)
    @Max(3000)
    year: number;

    @ApiProperty({ description: "INTERNAL_FILE_URL chung", example: "http://10.170.100.127:3009/file/internal" })
    @IsString()
    internalFileUrl: string;

    @ApiProperty({ description: "Chỉ convert DB -> S3 mà không migrate sang chung", default: false })
    @IsOptional()
    convertOnly?: boolean;
}
