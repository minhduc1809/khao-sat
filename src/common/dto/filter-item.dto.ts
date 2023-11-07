import { IsArray, IsEnum, IsOptional, IsString } from "class-validator";
import { OperatorType } from "../constant/constant";

export class FilterItemDto<E = any> {
    @IsString()
    field: keyof E;

    @IsEnum(OperatorType)
    @IsOptional()
    operator?: OperatorType;

    @IsArray()
    @IsOptional()
    values?: Array<string | number | Date | boolean | symbol>;
}
