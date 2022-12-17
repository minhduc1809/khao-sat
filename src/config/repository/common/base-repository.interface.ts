import { PageableDto } from "@common/dto/pageable.dto";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { DeleteManyResult, UpdateManyResult } from "@constant/api";
import {
  DeleteOneQuery,
  GetByIdQuery,
  GetManyQuery,
  GetOneQuery,
  GetPageQuery,
  UpdateByIdQuery,
  UpdateManyQuery,
  UpdateOneQuery,
} from "@constant/query";

type CreateDocument<E extends BaseEntity> = Partial<Pick<E, "_id">> &
  Omit<E, "_id">;

export interface BaseRepository<E extends BaseEntity> {
  create(document: CreateDocument<E>): Promise<E>;
  insertMany(documents: CreateDocument<E>[]): Promise<{ n: number }>;

  getById(id: string, query?: GetByIdQuery): Promise<E | null>;
  getOne(conditions: any, query?: GetOneQuery): Promise<E | null>;
  getMany(conditions: any, query?: GetManyQuery): Promise<E[]>;
  getPage(conditions: any, query?: GetPageQuery): Promise<PageableDto>;

  updateById(
    id: string,
    update: any,
    query?: UpdateByIdQuery,
  ): Promise<E | null>;
  updateOne(
    conditions: any,
    update: any,
    query?: UpdateOneQuery,
  ): Promise<E | null>;
  updateMany(
    conditions: any,
    update: any,
    query?: UpdateManyQuery,
  ): Promise<UpdateManyResult>;

  deleteById(id: string): Promise<E>;
  deleteOne(conditions: any, query?: DeleteOneQuery): Promise<E>;
  deleteMany(conditions: any): Promise<DeleteManyResult>;

  exists(conditions?: any): Promise<boolean>;
  count(conditions?: any): Promise<number>;
}
