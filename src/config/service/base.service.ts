/* eslint-disable @typescript-eslint/no-unused-vars */
import {
    DeleteOneQuery,
    ExportType,
    GetByIdQuery,
    GetManyQuery,
    GetOneQuery,
    GetPageQuery,
    UpdateByIdQuery,
    UpdateManyQuery,
    UpdateOneQuery,
    exportFileHelper,
} from "@common/constant";
import {
    getExportDefinition,
    getImportDefinition,
} from "@common/constant/class/entity-definition";
import { CommonQueryDto } from "@common/dto/common-query.dto";
import { ImportResultDto } from "@common/dto/entity-definition/import-result.dto";
import { ImportValidateRowDto } from "@common/dto/entity-definition/import-validate-row.dto";
import { ExportQueryDto } from "@common/dto/export-query.dto";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { BaseImportDto } from "@common/interface/base-import.dto";
import { ApiError } from "@config/exception/api-error";
import { ErrorCode } from "@config/exception/error-code";
import {
    BaseRepository,
    QueryCondition,
    UpdateDocument,
} from "@module/repository/common/base-repository.interface";
import { User } from "@module/user/entities/user.entity";
import { Type } from "@nestjs/common";
import { PickType } from "@nestjs/swagger";
import { plainToClass } from "class-transformer";
import { validateSync } from "class-validator";
import { NextFunction, Response } from "express";
import _ from "lodash";
import xlsx from "xlsx";

type ExportTransformedData = {
    fields: string[];
    value: unknown;
};

export class BaseService<E extends BaseEntity, R extends BaseRepository<E>> {
    constructor(
        private readonly repository: R,
        private readonly property: {
            notFoundCode?: ErrorCode;
        } = {},
    ) {}

    create(user: User, dto: any) {
        return this.repository.create(dto);
    }

    async getById(user: User, id: string, query?: GetByIdQuery) {
        const res = await this.repository.getById(id, query);
        if (!res && this.property.notFoundCode) {
            throw ApiError.NotFound(this.property.notFoundCode);
        }
        return res;
    }

    async getOne(
        user: User,
        conditions: QueryCondition<E>,
        query?: GetOneQuery,
    ) {
        const res = await this.repository.getOne(conditions, query);
        if (!res && this.property.notFoundCode) {
            throw ApiError.NotFound(this.property.notFoundCode);
        }
        return res;
    }

    getMany(user: User, conditions: QueryCondition<E>, query?: GetManyQuery) {
        return this.repository.getMany(conditions, query);
    }

    getPage(user: User, conditions: QueryCondition<E>, query?: GetPageQuery) {
        return this.repository.getPage(conditions, query);
    }

    async updateById(
        user: User,
        id: string,
        update: UpdateDocument<E>,
        query?: UpdateByIdQuery,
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
        query?: UpdateOneQuery,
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
        query?: UpdateManyQuery,
    ) {
        return this.repository.updateMany(conditions, update, query);
    }

    async deleteById(user: User, id: string) {
        const res = await this.repository.deleteById(id);
        if (!res && this.property.notFoundCode) {
            throw ApiError.NotFound(this.property.notFoundCode);
        }
        return res;
    }

    async deleteOne(
        user: User,
        conditions: QueryCondition<E>,
        query?: DeleteOneQuery,
    ) {
        const res = await this.repository.deleteOne(conditions, query);
        if (!res && this.property.notFoundCode) {
            throw ApiError.NotFound(this.property.notFoundCode);
        }
        return res;
    }

    deleteMany(user: User, conditions: QueryCondition<E>) {
        return this.repository.deleteMany(conditions);
    }

    getImportDefinition(user: User, entity: Type<E>) {
        return getImportDefinition(entity);
    }

    getImportTemplate(
        user: User,
        entity: Type<E>,
        res: Response,
        next: NextFunction,
    ) {
        try {
            const definition = getImportDefinition(entity);
            const header = definition.map((d) => d.label);
            const wb = xlsx.utils.book_new();
            wb.SheetNames.push("Data");
            const ws = xlsx.utils.aoa_to_sheet([header]);
            wb.Sheets[wb.SheetNames[0]] = ws;
            const buffer = xlsx.write(wb, {
                type: "buffer",
                compression: true,
            });
            exportFileHelper(buffer, "import-template", ExportType.XLSX, res);
        } catch (err) {
            next(err);
        }
    }

    async insertImport(
        user: User,
        entity: Type<any>,
        dto: BaseImportDto,
        mode: "validate" | "insert",
    ): Promise<ImportResultDto> {
        const mapTypeErrors: {
            [index: number]: ImportValidateRowDto["typeError"];
        } = {};
        const importFields = getImportDefinition(entity).map(
            (def) => def.field,
        );
        dto.rows.forEach((item, index) => {
            const row = plainToClass(PickType(entity, importFields), item);
            const errorData = validateSync(row);
            const typeErrorStrings = errorData.reduce(
                (list, e) => list.concat(Object.values(e.constraints)),
                [],
            );
            mapTypeErrors[index] = typeErrorStrings;
        });

        const mapDataErrors: {
            [index: number]: ImportValidateRowDto["dataError"];
        } = await this.repository.insertImport(dto.rows, {
            dryRun: mode === "validate",
        });

        const validate: ImportValidateRowDto[] = dto.rows.map((row, index) => {
            return {
                index,
                typeError: mapTypeErrors[index],
                dataError: mapDataErrors[index],
            };
        });
        const error =
            Object.values(mapTypeErrors).some((e) => e.length > 0) ||
            Object.values(mapDataErrors).some((e) => e.length > 0);
        return {
            error,
            validate,
        };
    }

    getExportDefinition(user: User, entity: Type<E>) {
        return getExportDefinition(entity);
    }

    private transformExportData(
        object: unknown,
        parendFields: string[],
    ): ExportTransformedData[] {
        const type = typeof object;
        let result: ExportTransformedData[] = [];
        if (type === "object") {
            _.forOwn(document, (value, key) => {
                const fields = parendFields.concat(key);
                const childResult = this.transformExportData(value, fields);
                result = result.concat(...childResult);
            });
        } else {
            return [{ fields: parendFields, value: object }];
        }
        return result;
    }

    async getExport(
        user: User,
        entity: Type<E>,
        conditions: QueryCondition<E>,
        query: CommonQueryDto,
        exportQuery: ExportQueryDto,
        res: Response,
        next: NextFunction,
    ) {
        const data = await this.repository.getExport(
            conditions,
            query,
            exportQuery,
        );
        const exportData = data.map((document) =>
            this.transformExportData(document, []),
        );
        const wb = xlsx.utils.book_new();
        wb.SheetNames.push("Data");
        const ws = xlsx.utils.json_to_sheet(exportData);
        wb.Sheets[wb.SheetNames[0]] = ws;
        const buffer = xlsx.write(wb, {
            type: "buffer",
            compression: true,
        });
        exportFileHelper(
            buffer,
            `export-${entity.name}.xlsx`,
            ExportType.XLSX,
            res,
        );
    }
}
