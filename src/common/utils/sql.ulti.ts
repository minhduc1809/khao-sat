import { OperatorSqlOptions, OperatorType } from "@common/constant";
import { CommonQueryDto } from "@common/dto/common-query.dto";
import { ExportDefinitionQueryDto } from "@common/dto/entity-definition/export-definition-query.dto";
import { ExportQueryDto } from "@common/dto/export-query.dto";
import { BaseEntity } from "@common/interface/base-entity.interface";
import {
    BaseCommandOption,
    QueryCondition,
} from "@module/repository/common/base-repository.interface";
import {
    FindOptions,
    IncludeOptions,
    Includeable,
    Op,
    Order,
    Transaction,
    WhereOptions,
} from "sequelize";
import { StringUtil } from "./string.util";

type ExportTreeNode = {
    field: string;
    fields: string[];
    children?: string[];
};
class SqlUtilLoader {
    getAttributes(select: CommonQueryDto["select"]):
        | {
              exclude: string[];
          }
        | string[] {
        select = select || {};
        const include = Object.entries(select).filter((item) => item[1] === 1);
        const exclude = Object.entries(select).filter((item) => item[1] === 0);
        if (include.length > 0) {
            return include.map((item) => item[0]);
        }
        const res = { exclude: exclude.map((item) => item[0]) };
        return res;
    }

    getOrder(sort: CommonQueryDto["sort"]): Order {
        sort = sort || {};
        const res: Order = Object.entries(sort).map((item) => {
            if (item[1] === -1) {
                return [item[0], "DESC"];
            } else {
                return [item[0], "ASC"];
            }
        });
        return res;
    }

    getIncludeable<E extends BaseEntity = BaseEntity>(
        population: CommonQueryDto<E>["population"],
    ): Includeable[] {
        if (population) {
            return population.map((p) => {
                const include: Includeable = {
                    association: p.path as string,
                    attributes: this.getAttributes(p.fields),
                    include: this.getIncludeable(p.population),
                    // required: true,
                };
                if (!include.include) {
                    delete include.include;
                }
                return include;
            });
        }
    }

    // TODO: Update base;
    getCondition<E extends BaseEntity>(
        condition: QueryCondition<E>,
        filters: CommonQueryDto["filters"],
    ): WhereOptions<E> {
        const res = {};
        filters?.forEach((item) => {
            switch (item.operator) {
                case OperatorType.NOT_NULL:
                case OperatorType.NULL: {
                    item.values = undefined;
                    break;
                }
            }
            const field =
                typeof item.field === "string"
                    ? item.field
                    : Array.isArray(item.field)
                      ? `$${item.field.join(".")}$`
                      : item.field.toString();
            res[field] = res[field] || {};
            if (item.values) {
                const regex = item.values?.[0]?.toString()
                    ? StringUtil.regexMatch(item.values?.[0]?.toString())
                    : item.values?.[0]?.toString();
                switch (item.operator) {
                    // 4 phép so sánh string thì sẽ dùng REGEX
                    case OperatorType.CONTAIN:
                    case OperatorType.NOT_CONTAIN: {
                        res[field][OperatorSqlOptions[item.operator]] = regex;
                        break;
                    }
                    case OperatorType.START_WITH: {
                        res[field][OperatorSqlOptions[item.operator]] =
                            (regex && `^${regex}`) ?? null;
                        break;
                    }
                    case OperatorType.END_WITH: {
                        res[field][OperatorSqlOptions[item.operator]] =
                            (regex && `${regex}$`) ?? null;
                        break;
                    }
                    // LƯU Ý: Phép equal, not equal không áp dụng regex nên bắt buộc chuỗi kí tự phải chính xác theo case-sensitive
                    case OperatorType.EQUAL:
                    case OperatorType.LESS_EQUAL:
                    case OperatorType.LESS_THAN:
                    case OperatorType.GREAT_EQUAL:
                    case OperatorType.GREAT_THAN: {
                        res[field][OperatorSqlOptions[item.operator]] =
                            item.values[0] ?? null;
                        break;
                    }
                    case OperatorType.NOT_EQUAL: {
                        res[field][Op.or] = [
                            { [Op.ne]: item.values[0] ?? null },
                            { [Op.eq]: null },
                        ];
                        break;
                    }
                    case OperatorType.BETWEEN:
                    case OperatorType.NOT_BETWEEN:
                    case OperatorType.INCLUDE:
                    case OperatorType.NOT_INCLUDE: {
                        res[field][OperatorSqlOptions[item.operator]] =
                            item.values || [];
                        break;
                    }
                    case OperatorType.LIKE: {
                        res[field][Op.like] = item.values[0] || null;
                        break;
                    }
                    case OperatorType.NOT_LIKE: {
                        res[field][Op.notLike] = item.values[0] || null;
                        break;
                    }
                    default: {
                        res[field] = item.values[0] ?? null;
                        break;
                    }
                }
            } else {
                switch (item.operator) {
                    case OperatorType.NOT_NULL: {
                        res[field][Op.not] = null;
                        break;
                    }
                    case OperatorType.NULL: {
                        res[field][Op.is] = null;
                        break;
                    }
                    default: {
                        res[field] = item.values[0] ?? null;
                        break;
                    }
                }
            }
        });

        // Các điều kiện trong condition sẽ quan trọng hơn, mặc định operator là Equal
        Object.entries(condition || {}).map(([key, value]) => {
            if (typeof value === "object" && Op.eq in (value || {})) {
                res[key] = value[Op.eq] ?? null;
            } else {
                res[key] = value ?? null;
            }
        });
        return res;
    }

    private convertInclude(
        definition: ExportDefinitionQueryDto,
        index = 0,
    ): Includeable {
        if (index + 1 > definition.fields.length) {
            return null;
        }
        const res: Includeable = { association: definition.fields[index] };
        res.include = [this.convertInclude(definition, index + 1)].filter(
            Boolean,
        );
        return res;
    }

    getExportQuery<E extends BaseEntity>(
        condition: any,
        query: CommonQueryDto,
        exportQuery: ExportQueryDto & BaseCommandOption<Transaction>,
    ): FindOptions<E> {
        let finalQuery: FindOptions = {};
        if (exportQuery.ids) {
            finalQuery = { where: { _id: { [Op.in]: exportQuery.ids } } };
        } else {
            finalQuery = { where: this.getCondition(condition, query.filters) };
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

        const dfs = (node: ExportTreeNode): IncludeOptions => {
            const attributes: string[] = [];
            const include: IncludeOptions[] = [];
            node.children.forEach((child) => {
                const childNode = tree[child];
                if (childNode) {
                    if (childNode.children) {
                        const includeChild: IncludeOptions = {
                            association: childNode.field,
                            ...dfs(childNode),
                        };
                        include.push(includeChild);
                    } else {
                        attributes.push(childNode.field);
                    }
                }
            });
            const res: IncludeOptions = {};
            if (attributes.length > 0) {
                res.attributes = attributes;
            }
            if (include.length > 0) {
                res.include = include;
            }
            return res;
        };

        const includeNodes = dfs(treeRoot);
        Object.assign(finalQuery, includeNodes);
        finalQuery.transaction = exportQuery?.transaction;
        return finalQuery;
    }
}

const SqlUtil: SqlUtilLoader =
    global.SqlUtil || (global.SqlUtil = new SqlUtilLoader());

export { SqlUtil };
