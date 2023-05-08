import { GetManyQuery, GetPageQuery } from "@common/constant";
import { PageableDto } from "@common/dto/pageable.dto";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { BaseImportDto } from "@common/interface/base-import-dto.interface";
import { SystemRole } from "@module/user/common/constant";
import { User } from "@module/user/entities/user.entity";

export interface BaseController<E extends BaseEntity> {
    create(user: User, dto: unknown): Promise<E>;

    getMany(user: User, conditions: unknown, query: GetManyQuery): Promise<E[]>;

    getPage(
        user: User,
        conditions: unknown,
        query: GetPageQuery,
    ): Promise<PageableDto<E>>;

    getById(user: User, id: string): Promise<E>;

    updateById(user: User, id: string, dto: unknown): Promise<E>;

    deleteById(user: User, id: string): Promise<E>;
}

export interface BaseControllerConfig {
    authorize?: boolean;
    roles?: SystemRole[];
    routes?: {
        [key in BaseRoute]?: BaseRouteConfig;
    };
    import?: {
        enable: boolean;
        dto?: BaseImportDto;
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
    | "deleteById"
    | "importDefinition"
    | "importXlsxTemplate"
    | "importValidate"
    | "importInsert"
    | "exportDefinition"
    | "exportXlsx";
