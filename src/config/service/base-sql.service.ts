import { BaseEntity } from "@common/interface/base-entity.interface";
import { BaseService } from "./base.service";
import { SqlRepository } from "@module/repository/sequelize/sql.repository";
import {
    GetByIdQuery,
    GetOneQuery,
    GetManyQuery,
    GetPageQuery,
    UpdateOneQuery,
    UpdateManyQuery,
    UpdateManyResult,
    DeleteOneQuery,
    DeleteManyResult,
} from "@common/constant";
import { PageableDto } from "@common/dto/pageable.dto";
import { QueryCondition } from "@module/repository/common/base-repository.interface";
import { User } from "@module/user/entities/user.entity";
import { BaseImportService } from "./base-import.service";
import { ModelCtor, Model } from "sequelize-typescript";
import { ErrorCode } from "@config/exception/error-code";
import { BaseTransaction } from "@module/repository/common/base-transaction.interface";

export class BaseSqlService<E extends BaseEntity> extends BaseService<
    E,
    SqlRepository<E>
> {
    constructor(private readonly model: ModelCtor<Model<E, E>>) {
        super(new SqlRepository(model, {
            populate: 
        }));
    }
    getImportService(): BaseImportService<E, SqlRepository<E>> {
        throw new Error("Method not implemented.");
    }
    create(user: User, dto: any): Promise<E> {
        throw new Error("Method not implemented.");
    }
    getById(user: User, id: string, query?: GetByIdQuery<E>): Promise<E> {
        throw new Error("Method not implemented.");
    }
    getOne(
        user: User,
        conditions: QueryCondition<E>,
        query?: GetOneQuery<E>,
    ): Promise<E> {
        throw new Error("Method not implemented.");
    }
    getMany(
        user: User,
        conditions: QueryCondition<E>,
        query?: GetManyQuery<E>,
    ): Promise<E[]> {
        throw new Error("Method not implemented.");
    }
    getPage(
        user: User,
        conditions: QueryCondition<E>,
        query?: GetPageQuery<E>,
    ): Promise<PageableDto<E>> {
        throw new Error("Method not implemented.");
    }
    updateById(
        user: User,
        id: string,
        update: Partial<Partial<E>>,
        query?: { upsert?: boolean; new?: boolean },
    ): Promise<E> {
        throw new Error("Method not implemented.");
    }
    updateOne(
        user: User,
        conditions: QueryCondition<E>,
        update: Partial<Partial<E>>,
        query?: UpdateOneQuery<E>,
    ): Promise<E> {
        throw new Error("Method not implemented.");
    }
    updateMany(
        user: User,
        conditions: QueryCondition<E>,
        update: Partial<Partial<E>>,
        query?: UpdateManyQuery<E>,
    ): Promise<UpdateManyResult> {
        throw new Error("Method not implemented.");
    }
    deleteById(user: User, id: string): Promise<E> {
        throw new Error("Method not implemented.");
    }
    deleteOne(
        user: User,
        conditions: QueryCondition<E>,
        query?: DeleteOneQuery<E>,
    ): Promise<E> {
        throw new Error("Method not implemented.");
    }
    deleteMany(
        user: User,
        conditions: QueryCondition<E>,
    ): Promise<DeleteManyResult> {
        throw new Error("Method not implemented.");
    }
}
