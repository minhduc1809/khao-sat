import { IsArray, IsEnum, IsOptional, IsString } from "class-validator";
import { OperatorType } from "../constant/constant";

export class FilterItemDto<E = any> {
    @IsString()
    @IsOptional()
    field?: keyof E | Array<string>;

    @IsEnum(OperatorType)
    @IsOptional()
    operator?: OperatorType;

    @IsArray()
    @IsOptional()
    values?: Array<string | number | Date | boolean | symbol>;

    @IsArray()
    @IsOptional()
    filters?: FilterItemDto<E | unknown>[];
}
