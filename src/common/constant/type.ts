import { CommonQueryDto } from "../dto/common-query.dto";

export type UpdateManyResult = { n?: number; affected: number };
export type DeleteManyResult = { n?: number; deleted: number };

export type GetByIdQuery = Pick<CommonQueryDto, "select">;
export type GetOneQuery = Pick<CommonQueryDto, "select" | "sort" | "filters">;
export type GetManyQuery = Pick<CommonQueryDto, "select" | "sort" | "filters">;
export type GetPageQuery = Pick<
    CommonQueryDto,
    "select" | "sort" | "page" | "limit" | "skip" | "filters"
>;
export type GetBatchQuery = Pick<CommonQueryDto, "select" | "limit">;

type UpdateQuery = { upsert?: boolean; new?: true };
export type UpdateByIdQuery = UpdateQuery;
export type UpdateOneQuery = Pick<CommonQueryDto, "sort"> & UpdateQuery;
export type UpdateManyQuery = Pick<CommonQueryDto, "sort"> & UpdateQuery;

export type DeleteOneQuery = Pick<CommonQueryDto, "sort">;
