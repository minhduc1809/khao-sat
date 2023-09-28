import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { Sequelize } from "sequelize-typescript";

@Injectable()
export class SequelizeService implements OnModuleInit {
    constructor(private sequelize: Sequelize) {}

    async onModuleInit() {
        // await this.removeDuplicatedForeignKeys();
        await this.removeDuplicatedUniqueContraints();
    }

    private async removeDuplicatedForeignKeys() {
        Logger.log("Removing duplicated foreign keys", SequelizeService.name);
        const query = this.sequelize.getQueryInterface();
        const tableNames = Object.values(this.sequelize.models).map(
            (model) => model.tableName,
        );

        const mapConstraintOID = await this.sequelize
            .query(
                "SELECT oid, conname FROM pg_constraint where contype = 'f' ",
            )
            .then((data) =>
                data
                    .reduce<Array<{ oid: number; conname: string }>>(
                        (list, item: { oid: number; conname: string }) =>
                            list.concat(item),
                        [],
                    )
                    .reduce<{ [field: string]: number }>(
                        (map, item) =>
                            Object.assign(map, { [item.conname]: item.oid }),
                        {},
                    ),
            );

        await Promise.all(
            tableNames.map(async (table) => {
                const foreignKeyData = await query
                    .getForeignKeyReferencesForTable(table)
                    .then((res) => res as unknown[]);
                foreignKeyData.sort(
                    (a, b) =>
                        mapConstraintOID[a["constraintName"]] -
                        mapConstraintOID[b["constraintName"]],
                );
                const removeFKMap: { [key: string]: string[] } = {};
                foreignKeyData.forEach((item) => {
                    const key = [
                        "constraintSchema",
                        "constraintCatalog",
                        "tableName",
                        "tableSchema",
                        "tableCatalog",
                        "columnName",
                        "referencedTableSchema",
                        "referencedTableCatalog",
                        "referencedTableName",
                        "referencedColumnName",
                    ]
                        .map((field) => item[field])
                        .join();
                    if (!(key in removeFKMap)) {
                        removeFKMap[key] = [];
                    }
                    removeFKMap[key].push(item["constraintName"]);
                });
                for (const removeFKList of Object.values(removeFKMap)) {
                    const lastIndex = removeFKList.pop();
                    await Promise.all(
                        removeFKList.map((fk) =>
                            query
                                .removeConstraint(table, fk)
                                .then(() => {
                                    Logger.verbose(
                                        `Removed duplicated foreign key: ${table} - ${fk} (${mapConstraintOID[fk]})`,
                                        SequelizeService.name,
                                    );
                                })
                                .catch((err) => {
                                    Logger.verbose(
                                        `Error removed duplicated foreign key ${table} - ${fk} (${mapConstraintOID[fk]}): ${err.message}`,
                                        SequelizeService.name,
                                    );
                                }),
                        ),
                    );
                    Logger.verbose(
                        `Latest index: ${lastIndex} (${mapConstraintOID[lastIndex]})`,
                        SequelizeService.name,
                    );
                }
            }),
        );
    }

    private async removeDuplicatedUniqueContraints() {
        Logger.log(
            "Removing duplicated unique constraint",
            SequelizeService.name,
        );
        const query = this.sequelize.getQueryInterface();
        const tableNames = Object.values(this.sequelize.models).map(
            (model) => model.tableName,
        );

        const mapUniqueConstraintOID = await this.sequelize
            .query("SELECT oid, conname FROM pg_constraint where contype = 'u'")
            .then((data) => {
                return data
                    .reduce<Array<{ oid: number; conname: string }>>(
                        (list, item: { oid: number; conname: string }) =>
                            list.concat(item),
                        [],
                    )
                    .reduce<{ [field: string]: number }>(
                        (map, item) =>
                            Object.assign(map, { [item.conname]: item.oid }),
                        {},
                    );
            });

        await Promise.all(
            tableNames.map(async (table) => {
                const indexData = await query
                    .showIndex(table)
                    .then((res: unknown[]) => res);

                indexData.sort(
                    (a, b) =>
                        mapUniqueConstraintOID[a["name"]] -
                        mapUniqueConstraintOID[b["name"]],
                );
                const removeFKMap: { [key: string]: string[] } = {};
                indexData.forEach((item) => {
                    const key = String(item["definition"]).replace(
                        item["name"],
                        "UNIQUE_CONSTRAINT",
                    );
                    if (!(key in removeFKMap)) {
                        removeFKMap[key] = [];
                    }
                    removeFKMap[key].push(item["name"]);
                });
                for (const removeFKList of Object.values(removeFKMap)) {
                    const lastIndex = removeFKList.pop();
                    await Promise.all(
                        removeFKList.map(async (fk) => {
                            await query
                                .removeConstraint(table, fk)
                                .then(() => {
                                    Logger.verbose(
                                        `Removed duplicated unique constraint: ${table} - ${fk} (${mapUniqueConstraintOID[fk]})`,
                                        SequelizeService.name,
                                    );
                                })
                                .catch((err) => {
                                    console.error(err);
                                    Logger.error(
                                        `Error removed duplicated uniqe constaint ${table} - ${fk} (${mapUniqueConstraintOID[fk]}): ${err.message}`,
                                        SequelizeService.name,
                                    );
                                });
                            await query
                                .removeIndex(table, fk)
                                .then(() => {
                                    Logger.verbose(
                                        `Removed duplicated index: ${table} - ${fk} (${mapUniqueConstraintOID[fk]})`,
                                        SequelizeService.name,
                                    );
                                })
                                .catch((err) => {
                                    console.error(err);
                                    Logger.error(
                                        `Error removed duplicated index ${table} - ${fk} (${mapUniqueConstraintOID[fk]}): ${err.message}`,
                                        SequelizeService.name,
                                    );
                                });
                        }),
                    );
                    Logger.verbose(
                        `Latest index: ${lastIndex} (${
                            mapUniqueConstraintOID[lastIndex] || "NULL"
                        })`,
                        SequelizeService.name,
                    );
                }
            }),
        );
    }
}
