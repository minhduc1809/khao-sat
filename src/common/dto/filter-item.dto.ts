import { BaseEntity } from "@common/interface/base-entity.interface";
import { IsArray, IsEnum, IsOptional, IsString } from "class-validator";
import { OperatorType } from "../constant/constant";

export class FilterItemDto<E extends BaseEntity = BaseEntity> {
    @IsString()
    field: keyof E | string;

    @IsEnum(OperatorType)
    @IsOptional()
    operator?: OperatorType;

    @IsArray()
    @IsOptional()
    values?: Array<string | number | Date | boolean | symbol>;
}
