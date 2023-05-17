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
import { BaseError, DatabaseError, Op, ValidationError } from "sequelize";
import { Model, ModelCtor } from "sequelize-typescript";
import {
    BaseRepository,
    BaseRepositoryOption,
    CreateDocument,
    QueryCondition,
} from "../common/base-repository.interface";

export abstract class SqlRepository<E extends BaseEntity>
    implements BaseRepository<E>
{
    constructor(
        private readonly model: ModelCtor<Model<E>>,
        private readonly option: BaseRepositoryOption = {},
    ) {}

    async create(document: CreateDocument<E>): Promise<E> {
        const res = await this.model.create(document as any);
        return res as any;
    }

    async insertMany(documents: CreateDocument<E>[]): Promise<E[]> {
        const res = await this.model.bulkCreate(documents as any[]);
        return res as any[];
    }

    async getById(id: string, query?: GetByIdQuery): Promise<E> {
        const res = await this.model.findOne({
            where: { _id: id as any },
            attributes: SqlUtil.getAttributes(query?.select),
            include: SqlUtil.getIncludeable(
                query?.population || this.option?.populate?.getById,
            ),
        });
        return res as any;
    }

    async getOne(
        conditions: QueryCondition<E>,
        query?: GetOneQuery,
    ): Promise<E> {
        const res = await this.model.findOne({
            where: conditions as any,
            attributes: SqlUtil.getAttributes(query?.select),
            include: SqlUtil.getIncludeable(
                query?.population || this.option?.populate?.getOne,
            ),
        });
        return res as any;
    }

    async getMany(
        conditions: QueryCondition<E>,
        query?: GetManyQuery,
    ): Promise<E[]> {
        const res = await this.model.findAll({
            where: SqlUtil.getCondition(conditions, query?.filters),
            attributes: SqlUtil.getAttributes(query?.select),
            include: SqlUtil.getIncludeable(
                query?.population || this.option?.populate?.getMany,
            ),
            order: SqlUtil.getOrder(query?.sort),
        });
        return res as any[];
    }

    async getPage(
        conditions: QueryCondition<E>,
        query?: GetPageQuery,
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
        query?: GetBatchQuery,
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
        query?: { upsert?: boolean; new?: true },
    ): Promise<E> {
        const doc = await this.model.findOne({ where: { _id: id as any } });
        if (doc) {
            const res = await doc.update(update);
            if (query?.new === true) {
                return res as any;
            } else {
                return doc as any;
            }
        } else {
            if (query?.upsert === true) {
                update._id = id;
                const res = await this.create(update);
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
        query?: UpdateOneQuery,
    ): Promise<E> {
        const doc = await this.model.findOne({
            where: conditions as any,
            order: SqlUtil.getOrder(query?.sort),
        });
        if (doc) {
            const res = await doc.update(update);
            if (query?.new === true) {
                return res as any;
            } else {
                return doc as any;
            }
        } else {
            if (query?.upsert === true) {
                const createDoc = Object.assign({}, conditions, update);
                const res = await this.create(createDoc);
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
        query?: UpdateManyQuery,
    ): Promise<UpdateManyResult> {
        const res = await this.model.update(update, {
            where: conditions as any,
        });
        return { n: res.length, affected: res.length };
    }

    async deleteById(id: string): Promise<E> {
        const res = await this.model.findOne({ where: { _id: id as any } });
        if (res) {
            await res.destroy();
            return res as any;
        }
        return null;
    }

    async deleteOne(
        conditions: QueryCondition<E>,
        query?: DeleteOneQuery,
    ): Promise<E> {
        const res = await this.model.findOne({
            where: conditions as any,
            order: SqlUtil.getOrder(query?.sort),
        });
        if (res) {
            await res.destroy();
            return res as any;
        }
        return null;
    }

    async deleteMany(conditions: QueryCondition<E>): Promise<DeleteManyResult> {
        const res = await this.model.destroy({
            where: conditions as any,
        });
        return {
            n: res,
            deleted: res,
        };
    }

    async exists(conditions?: QueryCondition<E>): Promise<boolean> {
        const res = await this.model.findOne({
            where: conditions as any,
            attributes: { include: ["_id"] },
        });
        return !!res;
    }

    count(conditions?: QueryCondition<E>): Promise<number> {
        return this.model.count({ where: conditions as any });
    }

    async getExport(
        conditions: QueryCondition<E>,
        query: CommonQueryDto,
        exportQuery: ExportQueryDto,
    ): Promise<E[]> {
        const finalQuery = SqlUtil.getExportQuery(
            conditions,
            query,
            exportQuery,
        );
        // console.log("???", JSON.stringify(finalQuery, null, 2));
        const res = await this.model.findAll(finalQuery);
        return res.map((doc) => doc.toJSON());
    }

    async insertImport(
        data: E[],
        options: { dryRun: boolean } = { dryRun: false },
    ): Promise<{ [index: number]: ImportValidateRowDto["dataError"] }> {
        const transaction = await this.model.sequelize.transaction();
        const res: { [index: number]: ImportValidateRowDto["dataError"] } = {};

        for (let index = 0; index < data.length; ++index) {
            const row = data[index];
            let dataError: string[] = [];
            try {
                await this.model.create(row as any, { transaction });
            } catch (err) {
                let messages: string[];
                if (err instanceof ValidationError) {
                    messages = err.errors.map((e) => e.message);
                } else if (err instanceof DatabaseError) {
                    messages = [err.original.message];
                } else if (err instanceof BaseError) {
                    messages = [err.name];
                } else {
                    messages = [err.message];
                }
                dataError = messages;
            }
            res[index] = dataError;
        }
        if (options.dryRun !== true) {
            const error = Object.values(res).some((err) => err.length > 0);
            if (!error) {
                await transaction.commit();
            } else {
                await transaction.rollback();
            }
        } else {
            await transaction.rollback();
        }

        return res;
    }
}
