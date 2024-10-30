import { IsNumber, IsString } from "class-validator";
import { CreateFileDto } from "./create-file.dto";

export class ClientInitMultipartUploadDto extends CreateFileDto {
    @IsNumber()
    size: number;

    @IsString()
    filename: string;

    @IsString()
    mimetype: string;
}
