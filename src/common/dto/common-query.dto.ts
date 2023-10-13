import { Type } from "class-transformer";
import { IsNumber, IsOptional, ValidateNested } from "class-validator";
import { FilterItemDto } from "./filter-item.dto";
import { PopulationDto } from "./population.dto";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { ApiProperty } from "@nestjs/swagger";

export class CommonQueryDto<E extends BaseEntity = BaseEntity> {
    @IsOptional()
    select?: { [K in keyof E]?: 0 | 1 } & { [key: string]: 0 | 1 };

    @IsOptional()
    sort?: { [K in keyof E]?: -1 | 1 } & { [key: string]: -1 | 1 };

    @ValidateNested({ each: true })
    @Type(() => FilterItemDto)
    @IsOptional()
    @ApiProperty({ type: [FilterItemDto] })
    filters?: FilterItemDto<E>[];

    @IsOptional()
    @IsNumber()
    page?: number;

    @IsOptional()
    @IsNumber()
    limit?: number;

    @IsOptional()
    @IsNumber()
    skip?: number;

    @ValidateNested({ each: true })
    @Type(() => PopulationDto)
    @IsOptional()
    @ApiProperty({ type: [PopulationDto] })
    population?: PopulationDto<E>[];
}
