import { IsNumber, IsString } from "class-validator";

export class ImportValidateRowDto {
    @IsNumber()
    index: number;

    @IsString({ each: true })
    typeError: string[];

    @IsString({ each: true })
    dataError: string[];
}
