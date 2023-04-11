import { OperatorType } from "./constant";

export type UpdateManyResult = { n?: number; affected: number };
export type DeleteManyResult = { n?: number; deleted: number };

export type CommonQuery = {
    select?: { [field: string]: 0 | 1 };
    sort?: { [field: string]: -1 | 1 };
    filters?: FilterItem[];
    page?: number;
    limit?: number;
    skip?: number;
};

export type GetByIdQuery = Pick<CommonQuery, "select">;
export type GetOneQuery = Pick<CommonQuery, "select" | "sort">;
export type GetManyQuery = Pick<CommonQuery, "select" | "sort" | "filters">;
export type GetPageQuery = Pick<
    CommonQuery,
    "select" | "sort" | "page" | "limit" | "skip" | "filters"
>;
export type GetBatchQuery = Pick<CommonQuery, "select" | "limit">;

type UpdateQuery = { upsert?: boolean; new?: true };
export type UpdateByIdQuery = UpdateQuery;
export type UpdateOneQuery = Pick<CommonQuery, "sort"> & UpdateQuery;
export type UpdateManyQuery = Pick<CommonQuery, "sort"> & UpdateQuery;

export type DeleteOneQuery = Pick<CommonQuery, "sort">;

export type FilterItem = {
    field: string;
    operator?: OperatorType;
    values: (string | number)[];
};
