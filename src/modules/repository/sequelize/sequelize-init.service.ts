import { Injectable, Logger, OnApplicationBootstrap } from "@nestjs/common";
import { Sequelize } from "sequelize-typescript";

@Injectable()
export class SequelizeInitService implements OnApplicationBootstrap {
    constructor(private sequelize: Sequelize) {}

    async onApplicationBootstrap() {
        await this.removeSequelizeDuplicateForeignKeys();
    }

    private async removeSequelizeDuplicateForeignKeys() {
        Logger.log("Removing duplicated FK", SequelizeInitService.name);
        const query = this.sequelize.getQueryInterface();
        for (const model of Object.values(this.sequelize.models)) {
            const data = await query.getForeignKeysForTables([model.tableName]);
            for (const [tableName, value] of Object.entries(data)) {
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
        }
    }
}
