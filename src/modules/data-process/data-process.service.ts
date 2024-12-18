import { Injectable } from "@nestjs/common";
import pLimit from "p-limit";
import { Sequelize } from "sequelize-typescript";
import { ReplaceDomainUrlDto } from "./dto/replace-domain-url.dto";

@Injectable()
export class DataProcessService {
    constructor(private readonly sequelize: Sequelize) {}

    private getUpdateObjectReplaceDomain(obj: any, dto: ReplaceDomainUrlDto) {
        let updateObject: any;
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
                updateObject[key] =
                    type === "string" ? newValue : JSON.parse(newValue);
            }
        });
        return updateObject;
    }

    async replaceDomainUrl(dto: ReplaceDomainUrlDto) {
        const skipDbSet = new Set(dto.skipDbs || []);
        const models = this.sequelize.models;
        const limit = pLimit(32);
        for (const [modelName, model] of Object.entries(models)) {
            if (!skipDbSet.has(modelName)) {
                const data = await model.findAll({});
                await Promise.all(
                    data.map((obj, index) =>
                        limit(async () => {
                            const update = this.getUpdateObjectReplaceDomain(
                                obj.toJSON(),
                                dto,
                            );
                            const _id = obj.toJSON()["_id"];
                            if (update) {
                                await obj.update(update);
                                console.log(
                                    index + 1,
                                    "/",
                                    data.length,
                                    modelName,
                                    _id,
                                    "UPDATED",
                                );
                            } else {
                                console.log(
                                    index + 1,
                                    "/",
                                    data.length,
                                    modelName,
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
