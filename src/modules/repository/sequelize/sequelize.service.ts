import { Injectable, Logger, OnApplicationBootstrap } from "@nestjs/common";
import { ModelType, Sequelize } from "sequelize-typescript";
import { ImportDefinitionDto } from "../dto/import-definition.dto";
import { UserModel } from "./model/user.model";

@Injectable()
export class SequelizeService implements OnApplicationBootstrap {
    constructor(private sequelize: Sequelize) {}

    getModelImportDefinition(
        modelCtor: ModelType<unknown, unknown>,
    ): ImportDefinitionDto[] {
        const model = this.sequelize.model(modelCtor);
        const attributes = Object.values(model.getAttributes());
        const importDefinition: ImportDefinitionDto[] = attributes
            .filter((a) => a.comment)
            .map((a) => {
                return {
                    field: a.field,
                    title: a.comment,
                    required: a.allowNull === false,
                    type: a.type.toString({}),
                };
            });
        return importDefinition;
    }

    async onApplicationBootstrap() {
        const res = this.getModelImportDefinition(UserModel);
        console.log(res);
        await this.removeSequelizeDuplicateForeignKeys();
    }

    private async removeSequelizeDuplicateForeignKeys() {
        Logger.log("Removing duplicated constraints", SequelizeService.name);
        const query = this.sequelize.getQueryInterface();
        const tableNames = Object.values(this.sequelize.models).map(
            (model) => model.tableName,
        );
        const fkData = await query.getForeignKeysForTables(tableNames);
        for (const [tableName, value] of Object.entries(fkData)) {
            const fkList: string[] = value;
            fkList.sort();
            let current: string;
            const duplicatedFkList: string[] = [];
            for (const fk of fkList) {
                if (!current || !fk.startsWith(current)) {
                    current = fk;
                } else {
                    duplicatedFkList.push(fk);
                }
            }
            await Promise.all(
                duplicatedFkList.map(async (fk) => {
                    await query.removeConstraint(tableName, fk);
                    Logger.verbose(
                        `Removed duplicated FK: ${tableName} - ${fk}`,
                        SequelizeService.name,
                    );
                }),
            );
        }
        for (const tableName of tableNames) {
            const indexName: string[] = await query
                .showIndex(tableName)
                .then((res: unknown[]) => res.map((index) => index["name"]));
            indexName.sort();
            let current: string;
            const duplicatedIndexList: string[] = [];
            for (const index of indexName) {
                if (!current || !index.startsWith(current)) {
                    current = index;
                } else {
                    duplicatedIndexList.push(index);
                }
            }
            await Promise.all(
                duplicatedIndexList.map(async (index) => {
                    await query.removeConstraint(tableName, index);
                    Logger.verbose(
                        `Removed duplicated Index: ${tableName} - ${index}`,
                        SequelizeService.name,
                    );
                }),
            );
        }
    }
}
