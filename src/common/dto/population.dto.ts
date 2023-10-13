import { BaseEntity } from "@common/interface/base-entity.interface";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
    IsObject,
    IsOptional,
    IsString,
    ValidateNested,
} from "class-validator";

export class PopulationDto<T extends BaseEntity> {
    @IsString()
    @ApiProperty({ type: String })
    path: keyof T | string;

    @IsObject()
    @IsOptional()
    @ApiProperty({ type: Object })
    fields?: { [field: string]: 0 | 1 };

    @ValidateNested({ each: true })
    @Type(() => PopulationDto)
    @IsOptional()
    @ApiProperty({ type: [PopulationDto] })
    population?: PopulationDto<T>[];
}
