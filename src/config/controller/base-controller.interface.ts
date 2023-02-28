import { GetManyQuery, GetPageQuery } from "@common/constant";
import { PageableDto } from "@common/dto/pageable.dto";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { SystemRole } from "@module/user/common/constant";

export interface BaseController<E extends BaseEntity> {
    create(dto: unknown): Promise<E>;

    getMany(conditions: unknown, query: GetManyQuery): Promise<E[]>;

    getPage(conditions: unknown, query: GetPageQuery): Promise<PageableDto<E>>;

    getById(id: string): Promise<E>;

    updateById(id: string, dto: unknown): Promise<E>;

    deleteById(id: string): Promise<E>;
}

export interface BaseControllerConfig {
    authorize?: boolean;
    roles?: SystemRole[];
    routes?: {
        [key in BaseRoute]?: BaseRouteConfig;
    };
}

export interface BaseRouteConfig {
    enable?: boolean;
    roles?: SystemRole[];
}

export type BaseRoute =
    | "create"
    | "getMany"
    | "getPage"
    | "getById"
    | "updateById"
    | "deleteById";
