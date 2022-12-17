import { PageableDto } from "@common/dto/pageable.dto";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { GetManyQuery, GetPageQuery } from "@constant/query";

export interface BaseController<E extends BaseEntity> {
  create(dto: unknown): Promise<E>;

  getMany(conditions: unknown, query: GetManyQuery): Promise<E[]>;

  getPage(conditions: unknown, query: GetPageQuery): Promise<PageableDto<E>>;

  getById(id: string): Promise<E>;

  updateById(id: string, dto: unknown): Promise<E>;

  deleteById(id: string): Promise<E>;
}
