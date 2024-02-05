import { OperatorType } from "@common/constant";
import { CommonQueryDto } from "@common/dto/common-query.dto";
import { ExportQueryDto } from "@common/dto/export-query.dto";
import { PopulationDto } from "@common/dto/population.dto";
import { BaseEntity } from "@common/interface/base-entity.interface";
import {
    BaseCommandOption,
    QueryCondition,
} from "@module/repository/common/base-repository.interface";
import {
    ClientSession,
    FilterQuery,
    HydratedDocument,
    PopulateOptions,
    QueryOptions,
} from "mongoose";

type ExportTreeNode = {
    field: string;
    fields: string[];
    children?: string[];
};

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
    ): FilterQuery<E> {
        if (!filters || filters.length === 0) {
            return condition;
        }
        const res: FilterQuery<E> = { $and: [condition].filter(Boolean) };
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

    getExportQuery<E extends BaseEntity>(
        condition: any,
        query: CommonQueryDto,
        exportQuery: ExportQueryDto & BaseCommandOption<ClientSession>,
    ) {
        let filter: FilterQuery<E> = {};
        if (exportQuery.ids) {
            filter = { _id: { $in: exportQuery.ids } };
        } else {
            filter = this.getCondition(condition, query.filters);
        }
        const tree: {
            [field: string]: ExportTreeNode;
        } = {};
        exportQuery.definitions.forEach((def) => {
            def.fields.forEach((field, index) => {
                const fields = def.fields.slice(0, index + 1);
                const key = fields.join("/");
                if (!(key in tree)) {
                    tree[key] = { field, fields };
                }

                if (fields.length > 1) {
                    const parentKey = fields.slice(0, -1).join("/");
                    tree[parentKey].children = tree[parentKey].children || [];
                    tree[parentKey].children.push(key);
                }
            });
        });
        const treeRoot: ExportTreeNode = {
            field: null,
            fields: [],
            children: Object.entries(tree)
                .filter((item) => item[1].fields.length === 1)
                .map((item) => item[0]),
        };

        const dfs = (node: ExportTreeNode): PopulateOptions => {
            const select: string[] = [];
            const populate: PopulateOptions[] = [];
            node.children.forEach((child) => {
                const childNode = tree[child];
                if (childNode) {
                    if (childNode.children) {
                        const populateChild: PopulateOptions = {
                            path: childNode.field,
                            ...dfs(childNode),
                        };
                        populate.push(populateChild);
                    } else {
                        select.push(childNode.field);
                    }
                }
            });
            const res = {} as PopulateOptions;
            if (select.length > 0) {
                res.select = select;
            }
            if (populate.length > 0) {
                res.populate = populate;
            }
            return res;
        };
        const populate = this.getPopulate(query?.population || []);
        const populateNodes = dfs(treeRoot);
        populate.push(...((populateNodes.populate as PopulateOptions[]) || []));
        const select = populateNodes.select as string[];
        return { filter, select, populate };
    }
}

export const MongoUtil: MongoUtilLoader =
    global.MongoUtil || (global.MongoUtil = new MongoUtilLoader());
