import { BaseEntity } from "@common/interface/base-entity.interface";
import { CommonQueryDto } from "../dto/common-query.dto";
import { BaseQueryOption } from "@module/repository/common/base-repository.interface";

export type UpdateManyResult = { n?: number; affected: number };
export type DeleteManyResult = { n?: number; deleted: number };

export type GetByIdQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "select" | "population"
>;
export type GetOneQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "select" | "sort" | "filters" | "population"
> &
    BaseQueryOption<unknown>;
export type GetManyQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "select" | "sort" | "filters" | "population"
> &
    BaseQueryOption<unknown>;
export type GetPageQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "select" | "sort" | "page" | "limit" | "skip" | "filters" | "population"
> &
    BaseQueryOption<unknown>;

export type GetBatchQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "select" | "limit" | "population"
> &
    BaseQueryOption<unknown>;

export type ExistQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "filters"
> &
    BaseQueryOption<unknown>;
export type CountQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "filters"
> &
    BaseQueryOption<unknown>;

type UpdateQuery = { upsert?: boolean; new?: boolean };
export type UpdateByIdQuery = UpdateQuery & BaseQueryOption<unknown>;
export type UpdateOneQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "sort" | "filters"
> &
    UpdateQuery &
    BaseQueryOption<unknown>;
export type UpdateManyQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "filters"
> &
    UpdateQuery &
    BaseQueryOption<unknown>;

export type DeleteOneQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "sort" | "filters"
> &
    BaseQueryOption<unknown>;
export type DeleteManyQuery<E extends BaseEntity = BaseEntity> = Pick<
    CommonQueryDto<E>,
    "filters"
> &
    BaseQueryOption<unknown>;
