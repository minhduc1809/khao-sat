/* eslint-disable @typescript-eslint/no-unused-vars */
import {
    DeleteManyResult,
    DeleteOneQuery,
    GetBatchQuery,
    GetByIdQuery,
    GetManyQuery,
    GetOneQuery,
    GetPageQuery,
    UpdateManyQuery,
    UpdateManyResult,
    UpdateOneQuery,
} from "@common/constant";
import { CommonQueryDto } from "@common/dto/common-query.dto";
import { ImportValidateRowDto } from "@common/dto/entity-definition/import-validate-row.dto";
import { ExportQueryDto } from "@common/dto/export-query.dto";
import { PageableDto } from "@common/dto/pageable.dto";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { SqlUtil } from "@common/utils/sql.ulti";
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
    ) {}

    async create(
        document: CreateDocument<E>,
        options?: BaseCommandOption<Transaction>,
    ): Promise<E> {
        const res = await this.model.create(document as any, {
            transaction: options?.transaction,
        });
        return res as any;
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
        return res as any;
    }

    async getOne(
        conditions: QueryCondition<E>,
        query?: GetOneQuery & BaseQueryOption<Transaction>,
    ): Promise<E> {
        const res = await this.model.findOne({
            where: conditions as any,
            attributes: SqlUtil.getAttributes(query?.select),
            include: SqlUtil.getIncludeable(
                query?.population || this.option?.populate?.getOne,
            ),
            transaction: query?.transaction,
        });
        return res as any;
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
        return res as any[];
    }

    async getPage(
        conditions: QueryCondition<E>,
        query?: GetPageQuery & BaseQueryOption<Transaction>,
    ): Promise<PageableDto<E>> {
        const [rows, count] = await Promise.all([
            await this.model.findAll({
                where: SqlUtil.getCondition(conditions, query?.filters),
                attributes: SqlUtil.getAttributes(query?.select),
                offset: query?.skip,
                limit: query?.limit,
                order: SqlUtil.getOrder(query?.sort),
                include: SqlUtil.getIncludeable(
                    query?.population || this.option?.populate?.getPage,
                ),
            }),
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
            const res = await this.model.findAll({
                where: conditions,
                attributes: SqlUtil.getAttributes(query?.select),
                limit: query?.limit,
                include: SqlUtil.getIncludeable(
                    query?.population || this.option?.populate?.getBatch,
                ),
                transaction: query?.transaction,
            });
            if (res.length > 0) {
                yield res as any[];
            } else {
                return;
            }
        }
    }

    async updateById(
        id: string,
        update: Partial<CreateDocument<E>>,
        query?: {
            upsert?: boolean;
            new?: true;
        } & BaseCommandOption<Transaction>,
    ): Promise<E> {
        const doc = await this.model.findOne({
            where: { _id: id as any },
            transaction: query?.transaction,
        });
        if (doc) {
            const res = await doc.update(update, {
                transaction: query?.transaction,
            });
            if (query?.new === true) {
                return res as any;
            } else {
                return doc as any;
            }
        } else {
            if (query?.upsert === true) {
                update._id = id;
                const res = await this.create(update, {
                    transaction: query?.transaction,
                });
                if (query?.new === true) {
                    return res;
                }
            }
            return null;
        }
    }
    async updateOne(
        conditions: QueryCondition<E>,
        update: Partial<CreateDocument<E>>,
        query?: UpdateOneQuery & BaseCommandOption<Transaction>,
    ): Promise<E> {
        const doc = await this.model.findOne({
            where: conditions as any,
            order: SqlUtil.getOrder(query?.sort),
            transaction: query?.transaction,
        });
        if (doc) {
            const res = await doc.update(update, {
                transaction: query?.transaction,
            });
            if (query?.new === true) {
                return res as any;
            } else {
                return doc as any;
            }
        } else {
            if (query?.upsert === true) {
                const createDoc = Object.assign({}, conditions, update);
                const res = await this.create(createDoc, {
                    transaction: query?.transaction,
                });
                if (query?.new === true) {
                    return res;
                }
            }
            return null;
        }
    }

    async updateMany(
        conditions: QueryCondition<E>,
        update: any,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        query?: UpdateManyQuery & BaseCommandOption<Transaction>,
    ): Promise<UpdateManyResult> {
        const res = await this.model.update(update, {
            where: conditions as any,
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
            await res.destroy();
            return res as any;
        }
        return null;
    }

    async deleteOne(
        conditions: QueryCondition<E>,
        query?: DeleteOneQuery & BaseCommandOption<Transaction>,
    ): Promise<E> {
        const res = await this.model.findOne({
            where: conditions as any,
            order: SqlUtil.getOrder(query?.sort),
            transaction: query?.transaction,
        });
        if (res) {
            await res.destroy({ transaction: query?.transaction });
            return res as any;
        }
        return null;
    }

    async deleteMany(
        conditions: QueryCondition<E>,
        options?: BaseCommandOption<Transaction>,
    ): Promise<DeleteManyResult> {
        const res = await this.model.destroy({
            where: conditions as any,
            transaction: options?.transaction,
        });
        return {
            n: res,
            deleted: res,
        };
    }

    async exists(
        conditions?: QueryCondition<E>,
        options?: BaseQueryOption<Transaction>,
    ): Promise<boolean> {
        const res = await this.model.findOne({
            where: conditions as any,
            attributes: { include: ["_id"] },
            transaction: options?.transaction,
        });
        return !!res;
    }

    count(
        conditions?: QueryCondition<E>,
        options?: BaseQueryOption<Transaction>,
    ): Promise<number> {
        return this.model.count({
            where: conditions as any,
            transaction: options?.transaction,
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

    /**
     * @override
     * @param row Dòng dữ liệu cần nhập
     * @param transaction Transaction
     * @returns Dữ liệu sau khi tạo
     */
    async beforeCreateImport<Row = any>(
        row: Row,
        transaction: Transaction,
    ): Promise<Row> {
        return row;
    }

    private async createImport(row: any, transaction: Transaction) {
        row = await this.beforeCreateImport(row, transaction);
        return this.model.create(row, { transaction }) as any;
    }

    /**
     * @override
     * @param err Object lỗi cần xử lý
     * @returns Mảng các lỗi
     */
    customHandleImportError(err: Error): string[] {
        return this.defaultHandleImportError(err);
    }

    private defaultHandleImportError(err: Error): string[] {
        let defaultErrors: string[];
        if (err instanceof ValidationError) {
            defaultErrors = err.errors.map((e) => e.message);
        } else if (err instanceof DatabaseError) {
            defaultErrors = [err.original.message];
        } else if (err instanceof BaseError) {
            defaultErrors = [err.name];
        } else {
            defaultErrors = [String(err)];
        }
        return defaultErrors;
    }

    async insertImport(
        data: E[],
        options: { dryRun: boolean } & Required<BaseCommandOption<Transaction>>,
    ): Promise<{ [index: number]: ImportValidateRowDto["dataError"] }> {
        const res: { [index: number]: ImportValidateRowDto["dataError"] } = {};

        for (let index = 0; index < data.length; ++index) {
            const row = data[index];
            res[index] = [];
            try {
                await this.createImport(row, options?.transaction);
            } catch (err) {
                const messages = this.customHandleImportError(err);
                res[index] = messages;
            }
        }
        return res;
    }
}
