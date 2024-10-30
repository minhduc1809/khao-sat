import { IsNumber, IsString } from "class-validator";

export class ClientInitMultipartUploadResponseDto {
    @IsString()
    uploadId: string;

    @IsNumber()
    partSize: number;

    @IsNumber()
    totalPart: number;

    presignedUrls: {
        partNumber: number;
        presignedUrl: string;
    }[];

    fileId: string;
}
