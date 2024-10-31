import { MultipartPresignedUrlDataDto } from "./thong-tin-presigned-url.dto";

export class ClientInitMultipartUploadResponseDto {
    multipartPartSize: number;

    totalPart: number;

    presignedUrls: MultipartPresignedUrlDataDto[];

    fileId: string;
}
