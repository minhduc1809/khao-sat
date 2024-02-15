import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
    IsObject,
    IsOptional,
    IsString,
    ValidateNested,
} from "class-validator";

export class PopulationDto<E> {
    @IsString()
    @ApiProperty({ type: String })
    path: keyof E;

    @IsObject()
    @IsOptional()
    @ApiProperty({ type: Object })
    fields?: { [field: string]: 0 | 1 };

    @ValidateNested({ each: true })
    @Type(() => PopulationDto)
    @IsOptional()
    @ApiProperty({ type: [PopulationDto] })
    population?: PopulationDto<E[keyof E]>[];
}
