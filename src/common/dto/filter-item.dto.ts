import { EntityKeyOf } from "@common/constant";
import { OperatorType } from "../constant/constant";

type CommonFilterItemDto<E = any> = {
    [K in keyof E]: {
        field?: keyof E | Array<string>;

        operator?: OperatorType;

        values?: Array<string | number | Date | boolean | symbol>;

        filters?: CommonFilterItemDto<EntityKeyOf<E[K]>>[];
    };
}[keyof E];

export type FilterItemDto<E = any> =
    | CommonFilterItemDto<E>
    | CommonFilterItemDto;
