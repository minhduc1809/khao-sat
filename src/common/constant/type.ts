import { BaseEntity } from "@common/interface/base-entity.interface";
import { CommonQueryDto } from "../dto/common-query.dto";

export type UpdateManyResult = { n?: number; affected: number };
export type DeleteManyResult = { n?: number; deleted: number };

export type GetByIdQuery<T extends BaseEntity> = Pick<
    CommonQueryDto<T>,
    "select" | "population"
>;
export type GetOneQuery<T extends BaseEntity> = Pick<
    CommonQueryDto<T>,
    "select" | "sort" | "filters" | "population"
>;
export type GetManyQuery<T extends BaseEntity> = Pick<
    CommonQueryDto<T>,
    "select" | "sort" | "filters" | "population"
>;
export type GetPageQuery<T extends BaseEntity> = Pick<
    CommonQueryDto<T>,
    "select" | "sort" | "page" | "limit" | "skip" | "filters" | "population"
>;

export type GetBatchQuery<T extends BaseEntity> = Pick<
    CommonQueryDto<T>,
    "select" | "limit" | "population"
>;

export type ExistQuery<T extends BaseEntity> = Pick<
    CommonQueryDto<T>,
    "filters"
>;
export type CountQuery<T extends BaseEntity> = Pick<
    CommonQueryDto<T>,
    "filters"
>;

type UpdateQuery = { upsert?: boolean; new?: boolean };
export type UpdateByIdQuery = UpdateQuery;
export type UpdateOneQuery<T extends BaseEntity> = Pick<
    CommonQueryDto<T>,
    "sort" | "filters"
> &
    UpdateQuery;
export type UpdateManyQuery<T extends BaseEntity> = Pick<
    CommonQueryDto<T>,
    "filters"
> &
    UpdateQuery;

export type DeleteOneQuery<T extends BaseEntity> = Pick<
    CommonQueryDto<T>,
    "sort" | "filters"
>;
export type DeleteManyQuery<T extends BaseEntity> = Pick<
    CommonQueryDto<T>,
    "filters"
>;
