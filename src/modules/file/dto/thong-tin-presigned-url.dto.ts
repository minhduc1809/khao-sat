import { IsNumber, IsString } from "class-validator";

export class ThongTinPresignedUrlDto {
    @IsNumber()
    partNumber: number;

    @IsString()
    presignedUrl: string;
}
