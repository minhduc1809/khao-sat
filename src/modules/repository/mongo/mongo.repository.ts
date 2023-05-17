/* eslint-disable @typescript-eslint/no-unused-vars */
import {
    DeleteOneQuery,
    GetBatchQuery,
    GetByIdQuery,
    GetManyQuery,
    GetOneQuery,
    GetPageQuery,
    UpdateByIdQuery,
    UpdateManyQuery,
    UpdateOneQuery,
} from "@common/constant";
import { CommonQueryDto } from "@common/dto/common-query.dto";
import { ExportQueryDto } from "@common/dto/export-query.dto";
import { PageableDto } from "@common/dto/pageable.dto";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { MongoUtil } from "@common/utils/mongo.util";
import { ObjectUtil } from "@common/utils/object.util";
import {
    BaseRepository,
    BaseRepositoryOption,
} from "@module/repository/common/base-repository.interface";
import { FilterQuery, Model, UpdateQuery } from "mongoose";

export abstract class MongoRepository<E extends BaseEntity>
    implements BaseRepository<E>
{
    constructor(
        private readonly model: Model<E>,
        private readonly option: BaseRepositoryOption = {},
    ) {}

    create(document: E): Promise<E> {
        return this.model.create(document);
    }

    async insertMany(documents: E[]): Promise<{ n: number }> {
        const res = await this.model.insertMany(documents, {
            rawResult: true,
            ordered: true,
        });
        return { n: res.insertedCount };
    }

    getById(id: string, query?: GetByIdQuery): Promise<E> {
        const mongooseOptions = this.getMongooseOption(query);
        return this.model
            .findById(id)
            .populate<any>(
                MongoUtil.getPopulate(
                    query?.population || this.option.populate?.getById,
                ),
            )
            .setOptions(mongooseOptions)
            .exec();
    }

    getOne(conditions: FilterQuery<E>, query?: GetOneQuery): Promise<E> {
        const mongooseOptions = this.getMongooseOption(query);
        return this.model
            .findOne(conditions)
            .populate<any>(
                MongoUtil.getPopulate(
                    query?.population || this.option.populate?.getOne,
                ),
            )
            .setOptions(mongooseOptions)
            .exec();
    }

    getMany(conditions: FilterQuery<E>, query?: GetManyQuery): Promise<E[]> {
        const mongooseOptions = this.getMongooseOption(query);
        return this.model
            .find(conditions)
            .populate<any>(
                MongoUtil.getPopulate(
                    query?.population || this.option.populate?.getMany,
                ),
            )
            .setOptions(mongooseOptions)
            .exec();
    }

    async getPage(
        conditions: FilterQuery<E>,
        query?: GetPageQuery,
    ): Promise<PageableDto<any>> {
        const mongooseOptions = this.getMongooseOption(query);
        const [total, result] = await Promise.all([
            this.count(conditions),
            this.model
                .find(conditions)
                .populate<any>(
                    MongoUtil.getPopulate(
                        query?.population || this.option.populate?.getPage,
                    ),
                )
                .setOptions(mongooseOptions),
        ]);
        return PageableDto.create(query, total, result);
    }

    async *getBatch(
        conditions: any,
        query?: GetBatchQuery,
    ): AsyncGenerator<E[], undefined, undefined> {
        let previousId: string;
        while (true) {
            if (previousId) {
                Object.assign(conditions, { _id: { $gt: previousId } });
            }
            const res = await this.model
                .find(conditions)
                .populate(
                    MongoUtil.getPopulate(
                        query?.population || this.option.populate?.getBatch,
                    ),
                )
                .setOptions(query);
            if (res.length > 0) {
                yield res;
                previousId = res[res.length - 1]._id;
            } else {
                return;
            }
        }
    }

    updateById(
        id: string,
        update: UpdateQuery<E>,
        query?: UpdateByIdQuery,
    ): Promise<E> {
        return this.model.findByIdAndUpdate(id, update, query).exec();
    }

    updateOne(
        conditions: FilterQuery<E>,
        update: UpdateQuery<E>,
        query?: UpdateOneQuery,
    ): Promise<E> {
        return this.model.findOneAndUpdate(conditions, update, query).exec();
    }

    async updateMany(
        conditions: FilterQuery<E>,
        update: UpdateQuery<E>,
        query?: UpdateManyQuery,
    ): Promise<{ n?: number; affected: number }> {
        const res = await this.model.updateMany(conditions, update, query);
        const affected = res.modifiedCount + res.upsertedCount;
        return { n: res.matchedCount, affected };
    }

    deleteById(id: string): Promise<E> {
        return this.model.findByIdAndDelete(id).exec();
    }

    deleteOne(conditions: FilterQuery<E>, query?: DeleteOneQuery): Promise<E> {
        return this.model.findOneAndDelete(conditions, query).exec();
    }

    async deleteMany(conditions: FilterQuery<E>): Promise<{
        n?: number;
        deleted: number;
    }> {
        const res = await this.model.deleteMany(conditions);
        return { deleted: res.deletedCount };
    }

    async exists(conditions?: FilterQuery<E>): Promise<boolean> {
        const res = await this.model.exists(conditions as any);
        return Boolean(res?._id);
    }

    count(conditions?: any): Promise<number> {
        if (ObjectUtil.isEmptyObject(conditions) && !this.model.baseModelName) {
            return this.model.estimatedDocumentCount().exec();
        } else {
            return this.model.countDocuments(conditions as any).exec();
        }
    }

    private getMongooseOption(query: CommonQueryDto) {
        const option: any = {};
        if (query) {
            Object.entries(query).forEach(([key, value]) => {
                if (["select", "sort", "skip", "limit"].includes(key)) {
                    option[key] = value;
                }
            });
        }
        return option;
    }

    async getExport(
        condition: any,
        query: CommonQueryDto,
        exportQuery: ExportQueryDto,
    ): Promise<E[]> {
        // TODO: Implement mongo get export
        return null;
    }

    insertImport(
        data: E[],
        options?: { dryRun: boolean },
    ): Promise<{ [index: number]: string[] }> {
        // TODO: Implement mongo insert import
        return null;
    }
}
