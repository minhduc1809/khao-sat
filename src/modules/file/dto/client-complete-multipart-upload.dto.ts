import { Allow, IsString } from "class-validator";

export class ClientCompleteMultipartUploadDto {
    @IsString()
    uploadId: string;

    @IsString()
    fileId: string;

    @Allow()
    parts: {
        etag: string;
        part: number;
    }[];
}
