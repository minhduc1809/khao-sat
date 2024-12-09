import { BaseEntity } from "@common/interface/base-entity.interface";
import { QueryCondition } from "@module/repository/common/base-repository.interface";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
    IsBoolean,
    IsObject,
    IsOptional,
    IsString,
    ValidateNested,
} from "class-validator";
import { FilterItemDto } from "./filter-item.dto";

export class PopulationDto<E extends BaseEntity = any> {
    @IsString()
    @ApiProperty({ type: String })
    path: keyof E;

    @IsObject()
    @ApiProperty({ type: Object })
    condition?: QueryCondition<E>;

    @IsObject({ each: true })
    @ApiProperty({ type: [Object] })
    filter?: FilterItemDto[];

    @IsObject()
    @IsOptional()
    @ApiProperty({ type: Object })
    fields?: { [field: string]: 0 | 1 };

    @ValidateNested({ each: true })
    @Type(() => PopulationDto)
    @IsOptional()
    @ApiProperty({ type: [PopulationDto] })
    population?: PopulationDto<any>[];

    @IsOptional()
    @IsBoolean()
    hasMany?: boolean;
}
