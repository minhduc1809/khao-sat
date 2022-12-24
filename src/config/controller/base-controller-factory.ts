import { GetManyQuery, GetPageQuery, SystemRole } from "@common/constant";
import {
  ApiCondition,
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
  BaseControllerAuthorization,
  BaseRouteAuthorization,
} from "@config/controller/base-controller.decorator";
import {
  BaseController,
  BaseControllerConfig,
} from "@config/controller/base-controller.interface";
import { BaseService } from "@config/service/base.service";
import { BaseRepository } from "@module/repository/common/base-repository.interface";
import {
  Body,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Type,
  UsePipes,
} from "@nestjs/common";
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
  const conditionPipe = new AbstractValidationPipe(
    { whitelist: true },
    { query: conditionDto },
  );
  const createPipe = new AbstractValidationPipe(
    { whitelist: true },
    { body: createDto },
  );
  const updatePipe = new AbstractValidationPipe(
    { whitelist: true },
    { body: updateDto },
  );

  @BaseControllerAuthorization(config)
  class Controller implements BaseController<E> {
    constructor(private readonly service: BaseService<E, BaseRepository<E>>) {
      this.service = service;
    }

    @BaseRouteAuthorization("create", config)
    @ApiRecordResponse(entity)
    @ApiBody({ type: createDto })
    @UsePipes(createPipe)
    @Post()
    async create(@Body() dto: unknown) {
      return this.service.create(dto);
    }

    @BaseRouteAuthorization("getMany", config)
    @ApiListResponse(entity)
    @ApiCondition()
    @UsePipes(conditionPipe)
    @Get("many")
    async getMany(
      @RequestCondition(conditionDto) conditions: unknown,
      @RequestQuery() query: GetManyQuery,
    ) {
      return this.service.getMany(conditions, query);
    }

    @BaseRouteAuthorization("getPage", config)
    @ApiPageResponse(entity)
    @ApiCondition()
    @UsePipes(conditionPipe)
    @Get("page")
    async getPage(
      @RequestCondition(conditionDto) conditions: unknown,
      @RequestQuery() query: GetPageQuery,
    ) {
      return this.service.getPage(conditions, query);
    }

    @BaseRouteAuthorization("getById", config)
    @ApiRecordResponse(entity)
    @Get(":id")
    async getById(@Param("id") id: string) {
      return this.service.getById(id);
    }

    @BaseRouteAuthorization("updateById", config)
    @ApiBody({ type: updateDto })
    @ApiRecordResponse(entity)
    @UsePipes(updatePipe)
    @Put(":id")
    async updateById(@Param("id") id: string, @Body() dto: unknown) {
      return this.service.updateById(id, dto);
    }

    @BaseRouteAuthorization("deleteById", config)
    @ApiRecordResponse(entity)
    @Delete(":id")
    async deleteById(@Param("id") id: string) {
      return this.service.deleteById(id);
    }
  }
  return Controller;
}
