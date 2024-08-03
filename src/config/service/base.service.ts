/* eslint-disable @typescript-eslint/no-unused-vars */
import {
    CreateQuery,
    DeleteManyQuery,
    DeleteOneQuery,
    GetByIdQuery,
    GetManyQuery,
    GetOneQuery,
    GetPageQuery,
    UpdateByIdQuery,
    UpdateManyQuery,
    UpdateOneQuery,
} from "@common/constant";
import { DeleteManyByIdsDto } from "@common/dto/delete-many-by-ids.dto";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { ApiError } from "@config/exception/api-error";
import { ErrorCode } from "@config/exception/error-code";
import {
    BaseQueryOption,
    BaseRepository,
    CreateDocument,
    QueryCondition,
    UpdateDocument,
} from "@module/repository/common/base-repository.interface";
import { BaseTransaction } from "@module/repository/common/base-transaction.interface";
import { SettingService } from "@module/setting/setting.service";
import { User } from "@module/user/entities/user.entity";
import { BaseImportService } from "./base-import.service";

type ExportTransformedData = {
    fields: string[];
    value: unknown;
};

export class BaseService<E extends BaseEntity, R extends BaseRepository<E>> {
    constructor(
        private readonly repository: R,
        private readonly property: {
            settingService?: SettingService;
            notFoundCode?: ErrorCode;
            transaction?: BaseTransaction;
            importService?: BaseImportService<E, R>;
            useTransactionInsert?: boolean;
            useSavepoint?: boolean;
            concurentInsert?: number;
        } = {},
    ) {
        this.property.importService =
            this.property.importService ||
            new BaseImportService(repository, {
                settingService: this.property.settingService,
                transaction: this.property.transaction,
                useTransactionInsert: this.property.useTransactionInsert,
                useSavepoint: this.property.useSavepoint,
                concurentInsert: this.property.concurentInsert,
            });
    }

    getImportService(): BaseImportService<E, R> {
        return this.property.importService;
    }

    create(
        user: User,
        dto: Partial<E>,
        options?: CreateQuery<E> & BaseQueryOption<unknown>,
    ) {
        return this.repository.create(dto as CreateDocument<E>, options);
    }

    insertMany(
        user: User,
        list: CreateDocument<E>[],
        options?: BaseQueryOption<unknown>,
    ) {
        return this.repository.insertMany(list, options);
    }

    async getById(
        user: User,
        id: string,
        query?: GetByIdQuery<E> & BaseQueryOption<unknown>,
    ) {
        const res = await this.repository.getById(id, query);
        if (!res && this.property.notFoundCode) {
            throw ApiError.NotFound(this.property.notFoundCode);
        }
        return res;
    }

    async getOne(
        user: User,
        conditions: QueryCondition<E>,
        query?: GetOneQuery<E> & BaseQueryOption<unknown>,
    ) {
        const res = await this.repository.getOne(conditions, query);
        if (!res && this.property.notFoundCode) {
            throw ApiError.NotFound(this.property.notFoundCode);
        }
        return res;
    }

    getMany(
        user: User,
        conditions: QueryCondition<E>,
        query?: GetManyQuery<E> & BaseQueryOption<unknown>,
    ) {
        return this.repository.getMany(conditions, query);
    }

    getPage(
        user: User,
        conditions: QueryCondition<E>,
        query?: GetPageQuery<E> & BaseQueryOption<unknown>,
    ) {
        return this.repository.getPage(conditions, query);
    }

    async updateById(
        user: User,
        id: string,
        update: UpdateDocument<E>,
        query?: UpdateByIdQuery & BaseQueryOption<unknown>,
    ) {
        const res = await this.repository.updateById(id, update, query);
        if (!res && this.property.notFoundCode) {
            throw ApiError.NotFound(this.property.notFoundCode);
        }
        return res;
    }

    async updateOne(
        user: User,
        conditions: QueryCondition<E>,
        update: UpdateDocument<E>,
        query?: UpdateOneQuery<E> & BaseQueryOption<unknown>,
    ) {
        const res = await this.repository.updateOne(conditions, update, query);
        if (!res && this.property.notFoundCode) {
            throw ApiError.NotFound(this.property.notFoundCode);
        }
        return res;
    }

    updateMany(
        user: User,
        conditions: QueryCondition<E>,
        update: UpdateDocument<E>,
        query?: UpdateManyQuery<E> & BaseQueryOption<unknown>,
    ) {
        return this.repository.updateMany(conditions, update, query);
    }

    updateManyByIds(
        user: User,
        dto: { ids: string[]; update: UpdateDocument<E> },
        query?: UpdateManyQuery<E>,
    ) {
        return this.repository.updateMany(
            { _id: { $in: dto.ids } },
            dto.update,
            query,
        );
    }

    async deleteById(user: User, id: string, query?: BaseQueryOption<unknown>) {
        const res = await this.repository.deleteById(id, query);
        if (!res && this.property.notFoundCode) {
            throw ApiError.NotFound(this.property.notFoundCode);
        }
        return res;
    }

    async deleteManyByIds(
        user: User,
        dto: DeleteManyByIdsDto,
        query?: DeleteManyQuery<E>,
    ) {
        return this.repository.deleteMany({ _id: { $in: dto.ids } }, query);
    }

    async deleteOne(
        user: User,
        conditions: QueryCondition<E>,
        query?: DeleteOneQuery<E>,
    ) {
        const res = await this.repository.deleteOne(conditions, query);
        if (!res && this.property.notFoundCode) {
            throw ApiError.NotFound(this.property.notFoundCode);
        }
        return res;
    }

    deleteMany(
        user: User,
        conditions: QueryCondition<E>,
        query: BaseQueryOption<unknown>,
    ) {
        return this.repository.deleteMany(conditions, query);
    }
}
