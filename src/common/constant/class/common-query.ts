import { FilterItem } from "./filter-item";

export class CommonQuery {
    select?: { [field: string]: 0 | 1 };
    sort?: { [field: string]: -1 | 1 };
    filters?: FilterItem[];
    page?: number;
    limit?: number;
    skip?: number;
}
