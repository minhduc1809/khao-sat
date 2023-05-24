import { IsNumber, IsObject, IsString } from "class-validator";

export class ImportValidateRowDto {
    @IsObject()
    row: unknown;

    @IsNumber()
    index: number;

    @IsString({ each: true })
    typeError: string[];

    @IsString({ each: true })
    dataError: string[];
}
