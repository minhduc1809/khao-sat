import { OperatorType } from "@common/constant";
import { CommonQueryDto } from "@common/dto/common-query.dto";
import { ExportQueryDto } from "@common/dto/export-query.dto";
import { PopulationDto } from "@common/dto/population.dto";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { QueryCondition } from "@module/repository/common/base-repository.interface";
import { HydratedDocument, PopulateOptions, QueryOptions } from "mongoose";

class MongoUtilLoader {
    convertExportQuery<E extends BaseEntity>(
        exportQuery: ExportQueryDto,
    ): {
        condition: any;
        query: QueryOptions<HydratedDocument<E>>;
    } {
        // TODO
        const condition: unknown = {};
        if (exportQuery.ids) {
            Object.assign(condition, { _id: { $in: exportQuery.ids } });
        }
        // else if (exportQuery.query) {
        //     Object.assign(condition, {});
        // }
        return {
            condition,
            query: null,
        };
    }

    getPopulate<E extends BaseEntity = BaseEntity>(
        population: PopulationDto<E>[],
    ): PopulateOptions[] {
        if (population) {
            return population.map((option) => ({
                path: option.path as string,
                select: option.fields,
                populate: this.getPopulate(option.population),
            }));
        }
    }

    getCondition<E extends BaseEntity>(
        condition: QueryCondition<E>,
        filters?: CommonQueryDto<E>["filters"],
    ) {
        if (!filters || filters.length === 0) {
            return condition;
        }
        const res: { $and: any[] } = { $and: [condition].filter(Boolean) };
        filters.forEach((item) => {
            const field =
                typeof item.field === "string"
                    ? item.field
                    : Array.isArray(item.field)
                      ? `${item.field.join(".")}`
                      : item.field.toString();
            let component: any;
            switch (item.operator) {
                case OperatorType.CONTAIN: {
                    component = {
                        [field]: {
                            $regex: item.values?.[0],
                            $options: "i",
                        },
                    };
                    break;
                }
                case OperatorType.NOT_CONTAIN: {
                    component = {
                        [field]: {
                            $not: { $regex: item.values?.[0], $options: "i" },
                        },
                    };
                    break;
                }
                case OperatorType.START_WITH: {
                    component = {
                        [field]: {
                            $regex: `^${item.values?.[0]?.toString()}`,
                            $options: "i",
                        },
                    };
                    break;
                }
                case OperatorType.END_WITH: {
                    component = {
                        [field]: {
                            $regex: `${item.values?.[0]?.toString()}$`,
                            $options: "i",
                        },
                    };
                    break;
                }
                case OperatorType.EQUAL: {
                    component = { [field]: item.values?.[0] };
                    break;
                }
                case OperatorType.NOT_EQUAL: {
                    component = { [field]: { $ne: item.values?.[0] } };
                    break;
                }
                case OperatorType.LESS_EQUAL: {
                    component = { [field]: { $lte: item.values?.[0] } };
                    break;
                }
                case OperatorType.LESS_THAN: {
                    component = { [field]: { $lt: item.values?.[0] } };
                    break;
                }
                case OperatorType.GREAT_EQUAL: {
                    component = { [field]: { $gte: item.values?.[0] } };
                    break;
                }
                case OperatorType.GREAT_THAN: {
                    component = { [field]: { $gt: item.values?.[0] } };
                    break;
                }
                case OperatorType.BETWEEN: {
                    component = {
                        [field]: {
                            $gte: item.values?.[0],
                            $lte: item.values?.[1],
                        },
                    };
                    break;
                }
                case OperatorType.NOT_BETWEEN: {
                    component = {
                        [field]: {
                            $not: {
                                $gte: item.values?.[0],
                                $lte: item.values?.[1],
                            },
                        },
                    };
                    break;
                }
                case OperatorType.INCLUDE: {
                    component = {
                        [field]: {
                            $in: item.values,
                        },
                    };
                    break;
                }
                case OperatorType.NOT_INCLUDE: {
                    component = {
                        [field]: {
                            $nin: item.values,
                        },
                    };
                    break;
                }
                case OperatorType.NOT_NULL: {
                    component = {
                        [field]: {
                            $exists: true,
                            $ne: null,
                        },
                    };
                    break;
                }
                case OperatorType.NULL: {
                    component = {
                        $or: [
                            {
                                [field]: {
                                    $exists: false,
                                },
                            },
                            { [field]: null },
                        ],
                    };
                    break;
                }
                case OperatorType.LIKE: {
                    component = {
                        [field]: {
                            $regex: item.values?.[0],
                            $options: "i",
                        },
                    };
                    break;
                }
                case OperatorType.NOT_LIKE: {
                    component = {
                        [field]: {
                            $not: { $regex: item.values?.[0], $options: "i" },
                        },
                    };
                    break;
                }
                default: {
                    break;
                }
            }
            if (component) {
                res.$and.push(component);
            }
        });
        return res.$and.length > 0 ? res : {};
    }
}

export const MongoUtil: MongoUtilLoader =
    global.MongoUtil || (global.MongoUtil = new MongoUtilLoader());
