import { Injectable, Logger, OnApplicationBootstrap } from "@nestjs/common";
import { Sequelize } from "sequelize-typescript";

@Injectable()
export class SequelizeInitService implements OnApplicationBootstrap {
    constructor(private sequelize: Sequelize) {}

    async onApplicationBootstrap() {
        await this.removeSequelizeDuplicateForeignKeys();
    }

    private async removeSequelizeDuplicateForeignKeys() {
        Logger.log(
            "Removing duplicated constraints",
            SequelizeInitService.name,
        );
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
                        SequelizeInitService.name,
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
                        SequelizeInitService.name,
                    );
                }),
            );
        }
    }
}
