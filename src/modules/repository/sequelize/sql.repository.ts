/* eslint-disable @typescript-eslint/no-unused-vars */
import {
    CountQuery,
    DeleteManyQuery,
    DeleteManyResult,
    DeleteOneQuery,
    ExistQuery,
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
import { ImportError } from "@common/constant/class/import-error";
import { CommonQueryDto } from "@common/dto/common-query.dto";
import { ExportQueryDto } from "@common/dto/export-query.dto";
import { PageableDto } from "@common/dto/pageable.dto";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { SqlUtil } from "@common/utils/sql.ulti";
import { ApiError } from "@config/exception/api-error";
import { NotImplementedException } from "@nestjs/common";
import { I18nService } from "nestjs-i18n";
import {
    BaseError,
    DatabaseError,
    Op,
    Transaction,
    ValidationError,
} from "sequelize";
import { Model, ModelCtor } from "sequelize-typescript";
import {
    BaseCommandOption,
    BaseQueryOption,
    BaseRepository,
    BaseRepositoryOption,
    CreateDocument,
    QueryCondition,
} from "../common/base-repository.interface";

export abstract class SqlRepository<E extends BaseEntity>
    implements BaseRepository<E, Transaction>
{
    constructor(
        private readonly model: ModelCtor<Model<E>>,
        private readonly option: BaseRepositoryOption = {},

        private readonly i18n: I18nService,
    ) {}

    async create(
        document: CreateDocument<E>,
        options?: BaseCommandOption<Transaction>,
    ): Promise<E> {
        const res = await this.model.create(document as any, {
            transaction: options?.transaction,
        });
        return res.toJSON();
    }

    async insertMany(
        documents: Partial<E>[],
        options?: BaseCommandOption<Transaction>,
    ): Promise<{ n: number }> {
        const res = await this.model.bulkCreate(documents as any[], {
            transaction: options?.transaction,
        });
        return { n: res.length };
    }

    async getById(
        id: string,
        query?: GetByIdQuery & BaseQueryOption<Transaction>,
    ): Promise<E> {
        const res = await this.model.findOne({
            where: { _id: id as any },
            attributes: SqlUtil.getAttributes(query?.select),
            include: SqlUtil.getIncludeable(
                query?.population || this.option?.populate?.getById,
            ),
            transaction: query?.transaction,
        });
        return res?.toJSON() || null;
    }

    async getOne(
        conditions: QueryCondition<E>,
        query?: GetOneQuery & BaseQueryOption<Transaction>,
    ): Promise<E> {
        const res = await this.model.findOne({
            where: SqlUtil.getCondition(conditions, query?.filters),
            attributes: SqlUtil.getAttributes(query?.select),
            include: SqlUtil.getIncludeable(
                query?.population || this.option?.populate?.getOne,
            ),
            order: SqlUtil.getOrder(query?.sort),
            transaction: query?.transaction,
        });
        return res?.toJSON() || null;
    }

    async getMany(
        conditions: QueryCondition<E>,
        query?: GetManyQuery & BaseQueryOption<Transaction>,
    ): Promise<E[]> {
        const res = await this.model.findAll({
            where: SqlUtil.getCondition(conditions, query?.filters),
            attributes: SqlUtil.getAttributes(query?.select),
            include: SqlUtil.getIncludeable(
                query?.population || this.option?.populate?.getMany,
            ),
            order: SqlUtil.getOrder(query?.sort),
            transaction: query?.transaction,
        });
        return res.map((doc) => doc.toJSON());
    }

    async getPage(
        conditions: QueryCondition<E>,
        query?: GetPageQuery & BaseQueryOption<Transaction>,
    ): Promise<PageableDto<E>> {
        const [rows, count] = await Promise.all([
            await this.model
                .findAll({
                    where: SqlUtil.getCondition(conditions, query?.filters),
                    attributes: SqlUtil.getAttributes(query?.select),
                    offset: query?.skip,
                    limit: query?.limit,
                    order: SqlUtil.getOrder(query?.sort),
                    include: SqlUtil.getIncludeable(
                        query?.population || this.option?.populate?.getPage,
                    ),
                })
                .then((list) => list.map((row) => row.toJSON())),
            await this.model.count({
                where: SqlUtil.getCondition(conditions, query?.filters),
            }),
        ]);
        return PageableDto.create<E>(query, count, rows as any[]);
    }

    async *getBatch(
        conditions: any,
        query?: GetBatchQuery & BaseQueryOption<Transaction>,
    ): AsyncGenerator<E[], E[], string> {
        let previousId: string;
        while (true) {
            if (previousId) {
                Object.assign(conditions, { _id: { [Op.gt]: previousId } });
            }
            const res = await this.model
                .findAll({
                    where: conditions,
                    attributes: SqlUtil.getAttributes(query?.select),
                    limit: query?.limit,
                    include: SqlUtil.getIncludeable(
                        query?.population || this.option?.populate?.getBatch,
                    ),
                    transaction: query?.transaction,
                })
                .then((list) => list.map((row) => row.toJSON()));
            if (res.length > 0) {
                yield res as any[];
                previousId = res[res.length - 1]._id;
            } else {
                return;
            }
        }
    }

    distinct<Type = any>(field: string, conditions?: any): Promise<Type[]> {
        throw new NotImplementedException();
    }

    async updateById(
        id: string,
        update: Partial<CreateDocument<E>>,
        query?: UpdateByIdQuery & BaseCommandOption<Transaction>,
    ): Promise<E> {
        let res: Model<E, E>;
        if (query?.upsert === true) {
            const doc = Object.assign<any, Partial<CreateDocument<E>>>(
                { _id: id },
                update,
            );
            [res] = await this.model.upsert(doc, {
                conflictFields: ["_id"],
                conflictWhere: { _id: id } as any,
                transaction: query?.transaction,
            });
        } else {
            const doc = await this.model.findOne({
                where: { _id: id as any },
                transaction: query?.transaction,
            });
            if (doc) {
                res = await doc.update(update, {
                    transaction: query?.transaction,
                });
            }
        }
        if (res) {
            return query?.new === true ? res.toJSON() : (res.toJSON() as E);
        }
        return null;
    }
    async updateOne(
        conditions: QueryCondition<E>,
        update: Partial<CreateDocument<E>>,
        query?: UpdateOneQuery & BaseCommandOption<Transaction>,
    ): Promise<E> {
        let res: Model<E, E>;
        const finalCondition = SqlUtil.getCondition(conditions, query?.filters);
        if (query?.upsert === true) {
            const doc = Object.assign({}, finalCondition, update) as any;
            [res] = await this.model.upsert(doc as any, {
                conflictFields: Object.keys(finalCondition) as Array<keyof E>,
                conflictWhere: finalCondition,
                transaction: query?.transaction,
            });
        } else {
            const doc = await this.model.findOne({
                where: finalCondition,
                transaction: query?.transaction,
                order: SqlUtil.getOrder(query?.sort),
            });
            if (doc) {
                res = await doc.update(update, {
                    transaction: query?.transaction,
                });
            }
        }
        if (res) {
            return query?.new === true ? res.toJSON() : (res.toJSON() as E);
        }
        return null;
    }

    async updateMany(
        conditions: QueryCondition<E>,
        update: any,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        query?: UpdateManyQuery & BaseCommandOption<Transaction>,
    ): Promise<UpdateManyResult> {
        const finalCondition = SqlUtil.getCondition(conditions, query?.filters);
        const res = await this.model.update(update, {
            where: finalCondition,
            transaction: query?.transaction,
        });
        return { n: res.length, affected: res.length };
    }

    async deleteById(
        id: string,
        options?: BaseCommandOption<Transaction>,
    ): Promise<E> {
        const res = await this.model.findOne({
            where: { _id: id as any },
            transaction: options?.transaction,
        });
        if (res) {
            await res.destroy({
                transaction: options?.transaction,
            });
            return res.toJSON();
        }
        return null;
    }

    async deleteOne(
        conditions: QueryCondition<E>,
        query?: DeleteOneQuery & BaseCommandOption<Transaction>,
    ): Promise<E> {
        const finalCondition = SqlUtil.getCondition(conditions, query?.filters);
        const res = await this.model.findOne({
            where: finalCondition,
            order: SqlUtil.getOrder(query?.sort),
            transaction: query?.transaction,
        });
        if (res) {
            await res.destroy({ transaction: query?.transaction });
            return res.toJSON();
        }
        return null;
    }

    async deleteMany(
        conditions: QueryCondition<E>,
        query?: DeleteManyQuery & BaseCommandOption<Transaction>,
    ): Promise<DeleteManyResult> {
        const finalCondition = SqlUtil.getCondition(conditions, query?.filters);
        const res = await this.model.destroy({
            where: finalCondition,
            transaction: query?.transaction,
        });
        return {
            n: res,
            deleted: res,
        };
    }

    async exists(
        conditions?: QueryCondition<E>,
        query?: ExistQuery & BaseQueryOption<Transaction>,
    ): Promise<boolean> {
        const finalCondition = SqlUtil.getCondition(conditions, query?.filters);
        const res = await this.model.findOne({
            where: finalCondition,
            attributes: { include: ["_id"] },
            transaction: query?.transaction,
        });
        return !!res;
    }

    count(
        conditions?: QueryCondition<E>,
        query?: CountQuery & BaseQueryOption<Transaction>,
    ): Promise<number> {
        const finalCondition = SqlUtil.getCondition(conditions, query?.filters);
        return this.model.count({
            where: finalCondition,
            transaction: query?.transaction,
        });
    }

    async getExport(
        conditions: QueryCondition<E>,
        query: CommonQueryDto,
        exportQuery: ExportQueryDto & BaseQueryOption<Transaction>,
    ): Promise<E[]> {
        const finalQuery = SqlUtil.getExportQuery(
            conditions,
            query,
            exportQuery,
        );
        const res = await this.model.findAll(finalQuery);
        return res.map((doc) => doc.toJSON());
    }

    getRepositoryErrors(err: Error): string[] {
        let defaultErrors: string[];
        if (err instanceof ImportError) {
            defaultErrors = err.getMessages();
        } else if (err instanceof ApiError) {
            defaultErrors = [
                this.i18n.t(`error-message.${err.getCode()}`, {
                    args: err.getArgs(),
                }),
            ];
        } else if (err instanceof ValidationError) {
            defaultErrors = err.errors.map((e) => e.message);
        } else if (err instanceof DatabaseError) {
            defaultErrors = [err.original.message];
        } else if (err instanceof BaseError) {
            defaultErrors = [err.name];
        } else {
            defaultErrors = [err.message];
        }
        return defaultErrors;
    }
}
