import {
    DeleteManyResult,
    DeleteOneQuery,
    GetBatchQuery,
    GetByIdQuery,
    GetManyQuery,
    GetOneQuery,
    GetPageQuery,
    UpdateByIdQuery,
    UpdateManyQuery,
    UpdateManyResult,
    UpdateOneQuery,
} from "@common/constant";
import { CommonQueryDto } from "@common/dto/common-query.dto";
import { ImportValidateRowDto } from "@common/dto/entity-definition/import-validate-row.dto";
import { ExportQueryDto } from "@common/dto/export-query.dto";
import { PageableDto } from "@common/dto/pageable.dto";
import { PopulationDto } from "@common/dto/population.dto";
import { BaseEntity } from "@common/interface/base-entity.interface";

export type CreateDocument<E extends BaseEntity> = Partial<Pick<E, "_id">> &
    Omit<E, "_id">;

export type UpdateDocument<E extends BaseEntity> = Partial<CreateDocument<E>>;

export type QueryCondition<E extends BaseEntity> = {
    [P in keyof E]?: boolean | number | bigint | string | Date | object;
};

type BasePopulateKey =
    | "getById"
    | "getOne"
    | "getMany"
    | "getPage"
    | "getBatch";

type BasePopulateOption = {
    [key in BasePopulateKey]?: PopulationDto[];
};

export type BaseRepositoryOption = {
    populate?: BasePopulateOption;
};

export interface BaseRepository<E extends BaseEntity> {
    create(document: CreateDocument<E>): Promise<E>;
    insertMany(documents: CreateDocument<E>[]): Promise<{ n: number }>;

    getById(id: string, query?: GetByIdQuery): Promise<E | null>;
    getOne(
        conditions: QueryCondition<E>,
        query?: GetOneQuery,
    ): Promise<E | null>;
    getMany(conditions: QueryCondition<E>, query?: GetManyQuery): Promise<E[]>;
    getPage(
        conditions: QueryCondition<E>,
        query?: GetPageQuery,
    ): Promise<PageableDto<E>>;
    getBatch(
        conditions: any,
        query?: GetBatchQuery,
    ): AsyncGenerator<E[], E[], string>;

    updateById(
        id: string,
        update: UpdateDocument<E>,
        query?: UpdateByIdQuery,
    ): Promise<E | null>;
    updateOne(
        conditions: QueryCondition<E>,
        update: UpdateDocument<E>,
        query?: UpdateOneQuery,
    ): Promise<E | null>;
    updateMany(
        conditions: QueryCondition<E>,
        update: any,
        query?: UpdateManyQuery,
    ): Promise<UpdateManyResult>;

    deleteById(id: string): Promise<E>;
    deleteOne(
        conditions: QueryCondition<E>,
        query?: DeleteOneQuery,
    ): Promise<E>;
    deleteMany(conditions: QueryCondition<E>): Promise<DeleteManyResult>;

    exists(conditions?: QueryCondition<E>): Promise<boolean>;
    count(conditions?: QueryCondition<E>): Promise<number>;

    getExport(
        conditions: any,
        query: CommonQueryDto,
        exportQuery: ExportQueryDto,
    ): Promise<E[]>;

    insertImport(
        data: E[],
        options?: {
            dryRun: boolean;
        },
    ): Promise<{ [index: number]: ImportValidateRowDto["dataError"] }>;
}
