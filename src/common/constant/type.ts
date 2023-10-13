import { BaseEntity } from "@common/interface/base-entity.interface";
import { CommonQueryDto } from "../dto/common-query.dto";

export type UpdateManyResult = { n?: number; affected: number };
export type DeleteManyResult = { n?: number; deleted: number };

export type GetByIdQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "select" | "population"
>;
export type GetOneQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "select" | "sort" | "filters" | "population"
>;
export type GetManyQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "select" | "sort" | "filters" | "population"
>;
export type GetPageQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "select" | "sort" | "page" | "limit" | "skip" | "filters" | "population"
>;

export type GetBatchQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "select" | "limit" | "population"
>;

export type ExistQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "filters"
>;
export type CountQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "filters"
>;

type UpdateQuery = { upsert?: boolean; new?: boolean };
export type UpdateByIdQuery = UpdateQuery;
export type UpdateOneQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "sort" | "filters"
> &
    UpdateQuery;
export type UpdateManyQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "filters"
> &
    UpdateQuery;

export type DeleteOneQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "sort" | "filters"
>;
export type DeleteManyQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "filters"
>;
