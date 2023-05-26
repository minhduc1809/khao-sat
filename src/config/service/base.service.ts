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
import { EntityDefinition } from "@common/constant/class/entity-definition";
import { CommonQueryDto } from "@common/dto/common-query.dto";
import { ImportResultDto } from "@common/dto/entity-definition/import-result.dto";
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
import { BaseTransaction } from "@module/repository/common/base-transaction.interface";
import { User } from "@module/user/entities/user.entity";
import { Type } from "@nestjs/common";
import { plainToClass } from "class-transformer";
import { validateSync } from "class-validator";
import { NextFunction, Response } from "express";
import _ from "lodash";
import pLimit from "p-limit";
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
            transaction?: BaseTransaction;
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
        return EntityDefinition.getImportDefinition(entity);
    }

    getImportTemplate(
        user: User,
        entity: Type<E>,
        res: Response,
        next: NextFunction,
    ) {
        try {
            const definition = EntityDefinition.getImportDefinition(entity);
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

    /**
     * @override
     * @param rows Rows
     * @param transaction Transaction
     * @returns Rows, Context (Context dùng trong import)
     */
    async preprocessImport(
        rows: any[],
        transaction: unknown,
    ): Promise<{ rows: any[]; context?: any }> {
        return { rows };
    }

    /**
     * Logic xác thực dữ liệu
     * @override
     * @param row Rows
     * @param transaction Transaction
     * @param context Context lấy từ hàm preprocessImport(), có thể bổ sung trong quá trình xử lý
     * @returns Error strings
     */
    async validateAndTransformRowData(
        row: any,
        transaction: unknown,
        context?: any,
    ): Promise<{ doc: any; errors: string[] }> {
        return { doc: row, errors: [] };
    }

    /**
     * @override
     * Logic sau khi insert row vào CSDL
     * @param doc Bản ghi sau khi insert row vào CSDL
     * @param context ValidateContext
     * @returns
     */
    async afterInsertRow(doc: E, context?: any): Promise<E> {
        return doc;
    }

    private async defaultValidateRowType(
        row: string,
        RowClass: Type,
    ): Promise<string[]> {
        const rowClass = plainToClass(RowClass, row);
        const errorData = validateSync(rowClass);
        const defaultErrors = errorData.reduce(
            (list, e) => list.concat(Object.values(e.constraints)),
            [],
        );
        return defaultErrors;
    }

    async insertImport(
        user: User,
        dto: BaseImportDto,
        RowClass: Type<any>,
        options?: {
            dryRun: boolean;
        },
    ): Promise<ImportResultDto> {
        if (!this.property.transaction) {
            throw ApiError.BadRequest("error-import-transaction-empty");
        }
        const transaction = await this.property.transaction.startTransaction();
        const limit = pLimit(256);
        let error = false;
        const { rows, context } = await this.preprocessImport(
            dto.rows,
            transaction,
        );
        const validate: ImportResultDto["validate"] = await Promise.all(
            rows.map((row, index) =>
                limit(async () => {
                    const [defaultErrors, { doc, errors }] = await Promise.all([
                        this.defaultValidateRowType(row, RowClass),
                        this.validateAndTransformRowData(
                            row,
                            transaction,
                            context,
                        ),
                    ]);
                    const rowErrors = [...defaultErrors, ...errors];
                    if (rowErrors.length === 0) {
                        try {
                            const docInsert = await this.repository.create(
                                doc,
                                {
                                    transaction,
                                },
                            );
                            await this.afterInsertRow(docInsert, context);
                        } catch (err) {
                            const dataErrors =
                                this.repository.getRepositoryErrors(err);
                            rowErrors.push(...dataErrors);
                        }
                    }
                    error = error || rowErrors.length > 0;
                    return {
                        row,
                        index,
                        rowErrors,
                    };
                }),
            ),
        );
        if (options?.dryRun !== true) {
            await this.property.transaction.commitTransaction(transaction);
        } else {
            await this.property.transaction.abortTransaction(transaction);
        }
        return {
            error,
            validate,
        };
    }

    getExportDefinition(user: User, entity: Type<E>) {
        return EntityDefinition.getExportDefinition(entity);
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
