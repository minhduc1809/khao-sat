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
import { PageableDto } from "@common/dto/pageable.dto";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { SqlUtil } from "@common/utils/sql.ulti";
import { Includeable, Op } from "sequelize";
import { Model, ModelCtor } from "sequelize-typescript";
import {
    BaseRepository,
    CreateDocument,
    QueryCondition,
} from "../common/base-repository.interface";
import { ImportDefinitionDto } from "../dto/import-definition.dto";

export abstract class SqlRepository<E extends BaseEntity>
    implements BaseRepository<E>
{
    constructor(
        private readonly model: ModelCtor<Model<E>>,
        protected getIdInclude: Includeable | Includeable[],
        protected getOneInclude: Includeable | Includeable[],
        protected getManyInclude: Includeable | Includeable[],
        protected getPageInclude: Includeable | Includeable[],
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
            include: this.getIdInclude,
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
            include: this.getOneInclude,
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
            include: this.getManyInclude,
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
                include: this.getPageInclude,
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

    getImportDefinition(): ImportDefinitionDto[] {
        const attributes = Object.values(this.model.getAttributes());
        const importDefinition: ImportDefinitionDto[] = attributes
            .filter((a) => a.comment)
            .map((a) => {
                return {
                    field: a.field,
                    title: a.comment,
                    required: a.allowNull === false,
                    type: SqlUtil.convertImportDataType(a.type["key"]),
                };
            });
        return importDefinition;
    }
}
