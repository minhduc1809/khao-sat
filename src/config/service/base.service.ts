import {
    DeleteOneQuery,
    GetByIdQuery,
    GetManyQuery,
    GetOneQuery,
    GetPageQuery,
    UpdateByIdQuery,
    UpdateManyQuery,
    UpdateOneQuery,
} from "@common/constant";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { ApiError } from "@config/exception/api-error";
import { ErrorCode } from "@config/exception/error-code";
import { BaseRepository } from "@module/repository/common/base-repository.interface";

export class BaseService<E extends BaseEntity, R extends BaseRepository<E>> {
    constructor(
        private readonly repository: R,
        private readonly property: {
            notFoundCode?: ErrorCode;
        } = {},
    ) {}

    create(dto: any) {
        return this.repository.create(dto);
    }

    async getById(id: string, query?: GetByIdQuery) {
        const res = await this.repository.getById(id, query);
        if (!res && this.property.notFoundCode) {
            throw ApiError.NotFound(this.property.notFoundCode);
        }
        return res;
    }

    async getOne(conditions: unknown, query?: GetOneQuery) {
        const res = await this.repository.getOne(conditions, query);
        if (!res && this.property.notFoundCode) {
            throw ApiError.NotFound(this.property.notFoundCode);
        }
        return res;
    }

    getMany(conditions: unknown, query?: GetManyQuery) {
        return this.repository.getMany(conditions, query);
    }

    getPage(conditions: unknown, query?: GetPageQuery) {
        return this.repository.getPage(conditions, query);
    }

    async updateById(id: string, update: unknown, query?: UpdateByIdQuery) {
        const res = await this.repository.updateById(id, update, query);
        if (!res && this.property.notFoundCode) {
            throw ApiError.NotFound(this.property.notFoundCode);
        }
        return res;
    }

    async updateOne(
        conditions: unknown,
        update: unknown,
        query?: UpdateOneQuery,
    ) {
        const res = await this.repository.updateOne(conditions, update, query);
        if (!res && this.property.notFoundCode) {
            throw ApiError.NotFound(this.property.notFoundCode);
        }
        return res;
    }

    updateMany(conditions: unknown, update: unknown, query?: UpdateManyQuery) {
        return this.repository.updateMany(conditions, update, query);
    }

    async deleteById(id: string) {
        const res = await this.repository.deleteById(id);
        if (!res && this.property.notFoundCode) {
            throw ApiError.NotFound(this.property.notFoundCode);
        }
        return res;
    }

    async deleteOne(conditions: unknown, query?: DeleteOneQuery) {
        const res = await this.repository.deleteOne(conditions, query);
        if (!res && this.property.notFoundCode) {
            throw ApiError.NotFound(this.property.notFoundCode);
        }
        return res;
    }

    deleteMany(conditions: unknown) {
        return this.repository.deleteMany(conditions);
    }
}
