import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import pLimit from "p-limit";
import { Sequelize } from "sequelize-typescript";

@Injectable()
export class SequelizeService implements OnModuleInit {
    constructor(private sequelize: Sequelize) {}

    async onModuleInit() {
        await this.removeDuplicatedForeignKeys();
        await this.removeDuplicatedUniqueContraints();
    }

    private async removeDuplicatedForeignKeys() {
        const tableNames = Object.values(this.sequelize.models).map((model) => {
            return model.tableName;
        });
        Logger.verbose(
            "Removing duplicated foreign keys",
            SequelizeService.name,
        );
        const limit = pLimit(16);
        const deleteFkConnameList: string[] = await Promise.all(
            tableNames.map((tableName) =>
                limit(async () => {
                    const fkList: any[] = await this.sequelize.query(
                        `
                        select
                            oid,
                            conname,
                            conrelid::regclass AS table_name,
                            a.attname AS column_name,
                            contype
                        from
                            pg_constraint c
                        join
                            pg_attribute a ON a.attnum = ANY(c.conkey) AND a.attrelid = c.conrelid
                        where
                            contype = 'f' and conrelid::regclass = '"${tableName}"'::regclass
                        order by oid desc, column_name asc;
                        `,
                        { type: "select" },
                    );
                    const oldFkConnameList: string[] = [];
                    for (let i = 0; i < fkList.length; i++) {
                        if (
                            i > 0 &&
                            fkList[i].column_name === fkList[i - 1].column_name
                        ) {
                            oldFkConnameList.push(fkList[i].conname);
                        }
                    }
                    return oldFkConnameList;
                }),
            ),
        ).then((list) =>
            list.reduce((previous, item) => previous.concat(item), []),
        );
        if (deleteFkConnameList.length > 0) {
            await this.sequelize.query(
                `delete from pg_constraint where conname in (${deleteFkConnameList
                    .map((item) => `'${item}'`)
                    .join(",")})`,
                { type: "delete" },
            );
            Logger.warn(
                `Removed duplicated foreign keys: ${deleteFkConnameList.length} constraint(s)`,
                SequelizeService.name,
            );
        } else {
            Logger.verbose(`No duplicated foreign keys`, SequelizeService.name);
        }
    }

    private async removeDuplicatedUniqueContraints() {
        const tableNames = Object.values(this.sequelize.models).map((model) => {
            return model.tableName;
        });
        Logger.verbose(
            "Removing duplicated unique constraints",
            SequelizeService.name,
        );
        const limit = pLimit(16);
        const deleteUConnameList: string[] = await Promise.all(
            tableNames.map((tableName) =>
                limit(async () => {
                    const uList: any[] = await this.sequelize.query(
                        `
                        select
                            oid,
                            conname,
                            conrelid::regclass AS table_name,
                            a.attname AS column_name,
                            contype
                        from
                            pg_constraint c
                        join
                            pg_attribute a ON a.attnum = ANY(c.conkey) AND a.attrelid = c.conrelid
                        where
                            contype = 'u' and conrelid::regclass = '"${tableName}"'::regclass
                        order by oid desc, column_name asc;
                        `,
                        { type: "select" },
                    );
                    const oldUConnameList: string[] = [];
                    for (let i = 0; i < uList.length; i++) {
                        if (
                            i > 0 &&
                            uList[i].column_name === uList[i - 1].column_name
                        ) {
                            oldUConnameList.push(uList[i].conname);
                        }
                    }
                    return oldUConnameList;
                }),
            ),
        ).then((list) =>
            list.reduce((previous, item) => previous.concat(item), []),
        );
        if (deleteUConnameList.length > 0) {
            await this.sequelize.query(
                `delete from pg_constraint where conname in (${deleteUConnameList
                    .map((item) => `'${item}'`)
                    .join(",")})`,
                { type: "delete" },
            );
            Logger.verbose(
                `Removed duplicated unique constraints: ${deleteUConnameList.length} constraint(s)`,
                SequelizeService.name,
            );
        } else {
            Logger.verbose(
                `No duplicated unique constraints`,
                SequelizeService.name,
            );
        }
    }
}
