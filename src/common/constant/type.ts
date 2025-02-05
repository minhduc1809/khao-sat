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
    E extends Array<infer V> ? V : E extends object ? E : any;

type Prev = [0, 0, 1, 2, 3, 4, 5, 6, 7];

export type ArrayEntityKeyOf<E, Depth extends number = 8> = Depth extends 0
    ? []
    : E extends object
      ? {
            [K in keyof E]: [
                K,
                ...(
                    | ArrayEntityKeyOf<
                          E[K] extends Array<infer V> ? V : E[K],
                          Prev[Depth]
                      >
                    | []
                ),
            ];
        }[keyof E]
      : [];

export type RecKey<
    E,
    P extends string = "",
    Depth extends number = 8,
> = Depth extends 0
    ? never
    : {
          [K in keyof E]: E[K] extends Array<infer U>
              ?
                    | `${P}${K & string}`
                    | RecKey<U, `${P}${K & string}.`, Prev[Depth]>
              : E[K] extends object
                ?
                      | `${P}${K & string}`
                      | RecKey<E[K], `${P}${K & string}.`, Prev[Depth]>
                : `${P}${K & string}`;
      }[keyof E];

export type RecKeyValue<
    E,
    K extends string,
    Depth extends number = 8,
> = Depth extends 0
    ? never
    : K extends `${infer First}.${infer Rest}`
      ? First extends keyof E
          ? RecKeyValue<
                E[First] extends Array<infer V> ? V : E[First],
                Rest,
                Prev[Depth]
            >
          : never
      : K extends keyof E
        ? E[K] extends Array<infer V>
            ? V
            : E[K]
        : never;
