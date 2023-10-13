import { BaseEntity } from "@common/interface/base-entity.interface";
import { Type } from "class-transformer";
import { IsOptional, ValidateNested } from "class-validator";
import { CommonQueryDto } from "./common-query.dto";

export class MicroserviceCommonQueryDto<E extends BaseEntity> {
    @IsOptional()
    condition?: any;

    @ValidateNested()
    @Type(() => CommonQueryDto<E>)
    query: CommonQueryDto<E>;
}
