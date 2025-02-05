import { RecKey, RecKeyValue } from "@common/constant";
import { QueryCondition } from "@module/repository/common/base-repository.interface";
import { FilterItemDto } from "./filter-item.dto";

export type PopulationDto<E = any> = {
    [K in RecKey<E>]: {
        path: K;
        condition?: QueryCondition;
        fields?: { [field in RecKey<RecKeyValue<E, K>>]?: 0 | 1 };
        filter?: FilterItemDto<RecKeyValue<E, K>>[];
        population?: PopulationDto<RecKeyValue<E, K>>[];
        hasMany?: boolean;
    };
}[RecKey<E>];
