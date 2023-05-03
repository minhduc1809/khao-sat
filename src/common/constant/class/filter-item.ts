import { OperatorType } from "../constant";

export class FilterItem {
    field: string;
    operator?: OperatorType;
    values: (string | number)[];
}
