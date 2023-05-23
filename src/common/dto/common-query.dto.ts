import { Type } from "class-transformer";
import { IsOptional, ValidateNested } from "class-validator";
import { PopulationDto } from "./population.dto";

export class CommonQueryDto {
    select?: { [field: string]: 0 | 1 };
    sort?: { [field: string]: -1 | 1 };
    page?: number;
    limit?: number;
    skip?: number;

    @ValidateNested({ each: true })
    @Type(() => PopulationDto)
    @IsOptional()
    population?: PopulationDto[];
}
