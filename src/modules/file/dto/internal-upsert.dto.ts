import { ApiProperty } from "@nestjs/swagger";
import { IsIn, IsInt, IsOptional, IsString, Max, Min, ValidateIf } from "class-validator";
import { FileScope } from "../common/constant";

export class InternalUpsertDto {
    @ApiProperty({ description: "Tên phân hệ (subsystem)" })
    @IsString()
    subsystem: string;

    @ApiProperty({ description: "Năm lưu trữ", example: new Date().getFullYear() })
    @IsInt()
    @Min(1970)
    @Max(3000)
    year: number;

    @ApiProperty({ description: "Tên file gốc" })
    @IsString()
    filename: string;

    @ApiProperty({ description: "Mimetype của file" })
    @IsString()
    mimetype: string;

    @ApiProperty({ description: "Kích thước file (bytes)", required: false })
    @IsOptional()
    size?: number;

    @ApiProperty({ enum: FileScope, default: FileScope.INTERNAL, required: false })
    @IsOptional()
    @IsIn(Object.values(FileScope))
    scope?: FileScope;

    @ApiProperty({ description: "Nguồn link để fetch"})
    @IsString()
    sourceUrl: string;
}


