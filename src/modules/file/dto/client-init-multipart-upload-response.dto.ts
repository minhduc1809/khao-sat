import { IsNumber, IsString } from "class-validator";
import { ThongTinPresignedUrlDto } from "./thong-tin-presigned-url.dto";

export class ClientInitMultipartUploadResponseDto {
    @IsString()
    uploadId: string;

    @IsNumber()
    partSize: number;

    @IsNumber()
    totalPart: number;

    presignedUrls: ThongTinPresignedUrlDto[];

    fileId: string;
}
