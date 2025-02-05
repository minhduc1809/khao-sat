import { ArrayEntityKeyOf, EntityKeyOf } from "@common/constant";
import { OperatorType } from "../constant/constant";

export type FilterItemDto<E = any> = {
    [K in keyof E]: {
        field?: keyof E | ArrayEntityKeyOf<E>;
        operator?: OperatorType;
        values?: Array<string | number | Date | boolean | symbol>;
        filters?: FilterItemDto<EntityKeyOf<E[K]>>[];
    };
}[keyof E];
