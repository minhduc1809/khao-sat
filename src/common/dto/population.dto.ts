import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
    IsBoolean,
    IsObject,
    IsOptional,
    IsString,
    ValidateNested,
} from "class-validator";

export class PopulationDto<E = any> {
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
    population?: PopulationDto<any>[];

    @IsOptional()
    @IsBoolean()
    hasMany?: boolean;
}
