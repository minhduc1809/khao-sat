import { GetManyQuery, GetPageQuery } from "@common/constant";
import {
    ApiCondition,
    ApiGet,
    ApiListResponse,
    ApiPageResponse,
    ApiRecordResponse,
} from "@common/decorator/api.decorator";
import {
    RequestCondition,
    RequestQuery,
} from "@common/decorator/query.decorator";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { AbstractValidationPipe } from "@common/pipe/abstract-validation.pipe";
import {
    BaseControllerSetup,
    BaseRouteSetup,
} from "@config/controller/base-controller.decorator";
import {
    BaseController,
    BaseControllerConfig,
} from "@config/controller/base-controller.interface";
import { BaseService } from "@config/service/base.service";
import {
    BaseRepository,
    CreateDocument,
    QueryCondition,
    UpdateDocument,
} from "@module/repository/common/base-repository.interface";
import { SystemRole } from "@module/user/common/constant";
import { Body, Param, Type, UsePipes } from "@nestjs/common";
import { ApiBody } from "@nestjs/swagger";

export function BaseControllerFactory<E extends BaseEntity>(
    entity: Type<E>,
    conditionDto: Type<unknown>,
    createDto: Type<unknown>,
    updateDto: Type<unknown>,
    config: BaseControllerConfig = {
        authorize: true,
        routes: {
            create: {
                roles: [SystemRole.ADMIN],
            },
            getById: {
                roles: [SystemRole.ADMIN],
            },
            getMany: {
                roles: [SystemRole.ADMIN],
            },
            getPage: {
                roles: [SystemRole.ADMIN],
            },
            updateById: {
                roles: [SystemRole.ADMIN],
            },
            deleteById: {
                roles: [SystemRole.ADMIN],
            },
        },
    },
): Type<BaseController<E>> {
    const createPipe = new AbstractValidationPipe(
        { whitelist: true },
        { body: createDto },
    );
    const updatePipe = new AbstractValidationPipe(
        { whitelist: true },
        { body: updateDto },
    );

    @BaseControllerSetup(config)
    class Controller implements BaseController<E> {
        constructor(
            private readonly service: BaseService<E, BaseRepository<E>>,
        ) {
            this.service = service;
        }

        @BaseRouteSetup("create", config, "post")
        @ApiRecordResponse(entity)
        @ApiBody({ type: createDto })
        @UsePipes(createPipe)
        async create(@Body() dto: CreateDocument<E>) {
            return this.service.create(dto);
        }

        @BaseRouteSetup("getMany", config, "get")
        @ApiListResponse(entity)
        @ApiCondition()
        async getMany(
            @RequestCondition(conditionDto) conditions: QueryCondition<E>,
            @RequestQuery() query: GetManyQuery,
        ) {
            return this.service.getMany(conditions, query);
        }

        @BaseRouteSetup("getPage", config, "get")
        @ApiPageResponse(entity)
        @ApiCondition()
        @ApiGet()
        async getPage(
            @RequestCondition(conditionDto) conditions: QueryCondition<E>,
            @RequestQuery() query: GetPageQuery,
        ) {
            return this.service.getPage(conditions, query);
        }

        @BaseRouteSetup("getById", config, "get")
        @ApiRecordResponse(entity)
        async getById(@Param("id") id: string) {
            return this.service.getById(id);
        }

        @BaseRouteSetup("updateById", config, "put")
        @ApiBody({ type: updateDto })
        @ApiRecordResponse(entity)
        @UsePipes(updatePipe)
        async updateById(
            @Param("id") id: string,
            @Body() dto: UpdateDocument<E>,
        ) {
            return this.service.updateById(id, dto);
        }

        @BaseRouteSetup("deleteById", config, "delete")
        @ApiRecordResponse(entity)
        async deleteById(@Param("id") id: string) {
            return this.service.deleteById(id);
        }
    }
    return Controller;
}
