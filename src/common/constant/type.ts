import { BaseEntity } from "@common/interface/base-entity.interface";
import { BaseQueryOption } from "@module/repository/common/base-repository.interface";
import { CommonQueryDto } from "../dto/common-query.dto";

export type UpdateManyResult = { n?: number; affected: number };
export type DeleteManyResult = { n?: number; deleted: number };

export type CreateQuery<E extends BaseEntity = any> = Pick<
    CommonQueryDto<E>,
    "population"
>;

export type GetByIdQuery<E extends BaseEntity = any> = Pick<
    CommonQueryDto<E>,
    "select" | "population"
>;

export type GetOneQuery<E extends BaseEntity = any> = Pick<
    CommonQueryDto<E>,
    "select" | "sort" | "filters" | "population"
> &
    BaseQueryOption<unknown>;

export type GetManyQuery<E extends BaseEntity = any> = Pick<
    CommonQueryDto<E>,
    "select" | "sort" | "filters" | "population"
> &
    BaseQueryOption<unknown>;

export type GetPageQuery<E extends BaseEntity = any> = Pick<
    CommonQueryDto<E>,
    "select" | "sort" | "page" | "limit" | "skip" | "filters" | "population"
> &
    BaseQueryOption<unknown>;

export type GetBatchQuery<E extends BaseEntity = any> = Pick<
    CommonQueryDto<E>,
    "select" | "limit" | "population"
> &
    BaseQueryOption<unknown>;

export type ExistQuery<E extends BaseEntity = any> = Pick<
    CommonQueryDto<E>,
    "filters"
> &
    BaseQueryOption<unknown>;

export type DistinctQuery<E extends BaseEntity = any> = Pick<
    CommonQueryDto<E>,
    "filters" | "population"
>;

export type CountQuery<E extends BaseEntity = any> = Pick<
    CommonQueryDto<E>,
    "filters" | "population"
> &
    BaseQueryOption<unknown>;

type UpdateQuery = { upsert?: boolean; new?: boolean };
export type UpdateByIdQuery = UpdateQuery & BaseQueryOption<unknown>;
export type UpdateOneQuery<E extends BaseEntity = any> = Pick<
    CommonQueryDto<E>,
    "sort" | "filters"
> &
    UpdateQuery &
    BaseQueryOption<unknown>;
export type UpdateManyQuery<E extends BaseEntity = any> = Pick<
    CommonQueryDto<E>,
    "filters"
> &
    UpdateQuery &
    BaseQueryOption<unknown>;

export type DeleteOneQuery<E extends BaseEntity = any> = Pick<
    CommonQueryDto<E>,
    "sort" | "filters"
> &
    BaseQueryOption<unknown>;
export type DeleteManyQuery<E extends BaseEntity = any> = Pick<
    CommonQueryDto<E>,
    "filters"
> &
    BaseQueryOption<unknown>;

export type EntityKeyOf<E> =
    E extends Array<any> ? E[number] : E extends object ? E : any;

export type RecursivePaths<T, P extends string = ""> = {
    [K in keyof T]: T[K] extends Array<infer U>
        ? `${P}${K & string}` | RecursivePaths<U, `${P}${K & string}.`> // If array, use its element type
        : T[K] extends object
          ? `${P}${K & string}` | RecursivePaths<T[K], `${P}${K & string}.`> // If object, continue recursion
          : `${P}${K & string}`;
};
