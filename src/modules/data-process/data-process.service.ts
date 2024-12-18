import { Injectable } from "@nestjs/common";
import { InjectConnection } from "@nestjs/mongoose";
import { Connection } from "mongoose";
import pLimit from "p-limit";
import { QueryTypes } from "sequelize";
import { Sequelize } from "sequelize-typescript";
import { ReplaceDomainUrlDto } from "./dto/replace-domain-url.dto";

@Injectable()
export class DataProcessService {
    constructor(
        private readonly sequelize: Sequelize,
        @InjectConnection() private readonly connection: Connection,
    ) {}

    private getUpdateObjectReplaceDomain(obj: any, dto: ReplaceDomainUrlDto) {
        let updateObject: Record<
            string,
            { value: string; type: "string" | "object" }
        >;
        Object.keys(obj).forEach((key) => {
            const value = obj[key];
            const type = typeof value;
            let newValue: string;
            switch (type) {
                case "string": {
                    newValue = value;
                    break;
                }
                case "object": {
                    newValue = JSON.stringify(value);
                    break;
                }
            }
            if (newValue.includes(dto.oldDomain)) {
                updateObject ??= {};
                newValue = newValue.replace(dto.oldDomain, dto.newDomain);
                updateObject[key] = { value: newValue, type: type as any };
            }
        });
        return updateObject;
    }

    // async replaceDomainUrlMongo(dto: ReplaceDomainUrlDto) {
    //     const skipDbSet = new Set(dto.skipTables || []);
    //     const collections = await this.connection.db.collections();
    //     const limit = pLimit(32);
    //     for (const collection of collections) {
    //         if (!skipDbSet.has(collection.collectionName)) {
    //             for await (const data of collection.find()) {
    //             }

    //             await Promise.all(
    //                 data.map((obj, index) =>
    //                     limit(async () => {
    //                         const update = this.getUpdateObjectReplaceDomain(
    //                             obj.toJSON(),
    //                             dto,
    //                         );
    //                         const _id = obj.toJSON()["_id"];
    //                         if (update) {
    //                             await obj.update(update);
    //                             console.log(
    //                                 index + 1,
    //                                 "/",
    //                                 data.length,
    //                                 modelName,
    //                                 _id,
    //                                 "UPDATED",
    //                             );
    //                         } else {
    //                             console.log(
    //                                 index + 1,
    //                                 "/",
    //                                 data.length,
    //                                 modelName,
    //                                 _id,
    //                                 "SKIP",
    //                             );
    //                         }
    //                     }),
    //                 ),
    //             );
    //         }
    //     }
    // }

    async replaceDomainUrlSql(dto: ReplaceDomainUrlDto) {
        const skipDbSet = new Set(dto.skipTables || []);
        const tableNames = await this.sequelize
            .query(
                `
            SELECT table_name 
            FROM information_schema.tables
            WHERE table_schema = 'public' AND table_type = 'BASE TABLE';
          `,
                { type: QueryTypes.SELECT },
            )
            .then((list) => list.map((item) => String(item["table_name"])));
        const limit = pLimit(32);
        for (const tableName of tableNames) {
            if (!skipDbSet.has(tableName)) {
                const data = await this.sequelize.query(
                    `select * from "${tableName}"`,
                    { type: QueryTypes.SELECT },
                );
                await Promise.all(
                    data.map((obj, index) =>
                        limit(async () => {
                            const update = this.getUpdateObjectReplaceDomain(
                                obj,
                                dto,
                            );
                            const _id = obj["_id"];
                            if (update) {
                                const updateParams = Object.keys(update)
                                    .map((key) => {
                                        const item = update[key];
                                        switch (item.type) {
                                            case "string": {
                                                return `"${key}" = ${item.value}`;
                                            }
                                            case "object": {
                                                return `"${key}" = ${item.value}::json`;
                                            }
                                        }
                                    })
                                    .join();
                                const updateQuery = `update "${tableName}" set ${updateParams}`;
                                await this.sequelize.query(updateQuery, {
                                    type: QueryTypes.UPDATE,
                                });
                                console.log(
                                    index + 1,
                                    "/",
                                    data.length,
                                    tableName,
                                    _id,
                                    "UPDATED",
                                );
                            } else {
                                console.log(
                                    index + 1,
                                    "/",
                                    data.length,
                                    tableName,
                                    _id,
                                    "SKIP",
                                );
                            }
                        }),
                    ),
                );
            }
        }
    }
}
