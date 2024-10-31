import { PickType } from "@nestjs/swagger";
import { IsNumber, IsString } from "class-validator";
import { File } from "../entities/file.entity";

export class ClientInitMultipartUploadDto extends PickType(File, ["scope"]) {
    @IsNumber()
    size: number;

    @IsString()
    filename: string;

    @IsString()
    mimetype: string;

    @IsString()
    ext: string;
}
