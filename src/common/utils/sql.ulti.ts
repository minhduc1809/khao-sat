import { CommonQuery, OperatorType } from "@common/constant";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { QueryCondition } from "@module/repository/common/base-repository.interface";
import { FindAttributeOptions, Op, Order, WhereOptions } from "sequelize";
import { StringUtil } from "./string.util";

export class SqlUtil {
    static getAttributes(select: CommonQuery["select"]): FindAttributeOptions {
        select = select || {};
        const include = Object.entries(select).filter((item) => item[1] === 1);
        const exclude = Object.entries(select).filter((item) => item[1] === 0);
        const res: FindAttributeOptions = {
            exclude: exclude.map((item) => item[0]),
        };
        if (include.length > 0) {
            res.include = include.map((item) => item[0]);
        }
        return res;
    }

    static getOrder(sort: CommonQuery["sort"]): Order {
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

    static getCondition<E extends BaseEntity>(
        condition: QueryCondition<E>,
        filters: CommonQuery["filters"],
    ): WhereOptions<E> {
        const res = {};
        filters.forEach((item) => {
            if (!(item.field in res)) res[item.field] = {};
            if (item.values && item.values.length) {
                if (!item.operator) res[item.field][Op.eq] = item.values[0];
                else {
                    const regex = StringUtil.regexMatch(
                        item.values[0].toString(),
                    );
                    switch (item.operator) {
                        // 4 phép so sánh string thì sẽ dùng REGEX
                        case OperatorType.CONTAIN:
                        case OperatorType.NOT_CONTAIN:
                            res[item.field][OperatorSqlOptions[item.operator]] =
                                regex;
                            break;
                        case OperatorType.START_WITH:
                            res[item.field][
                                OperatorSqlOptions[item.operator]
                            ] = `^${regex}`;
                            break;
                        case OperatorType.END_WITH:
                            res[item.field][
                                OperatorSqlOptions[item.operator]
                            ] = `${regex}$`;
                            break;
                        // LƯU Ý: Phép equal, not eual không áp dụng regex nên bắt buộc chuỗi kí tự phải chính xác theo case-sensitive
                        case OperatorType.EQUAL:
                        case OperatorType.NOT_EQUAL:
                        case OperatorType.LESS_EQUAL:
                        case OperatorType.LESS_THAN:
                        case OperatorType.GREAT_EQUAL:
                        case OperatorType.GREAT_THAN:
                            res[item.field][OperatorSqlOptions[item.operator]] =
                                item.values[0];
                            break;
                        case OperatorType.BETWEEN:
                        case OperatorType.NOT_BETWEEN:
                        case OperatorType.INCLUDE:
                        case OperatorType.NOT_INCLUDE:
                            res[item.field][OperatorSqlOptions[item.operator]] =
                                item.values;
                            break;
                        default:
                            res[item.field][Op.eq] = item.values[0];
                            break;
                    }
                }
            }
        });
        // Các điều kiện trong condition sẽ quan trọng hơn, mặc định operator là Equal
        Object.entries(condition).map(([key, value]) => {
            res[key] = {};
            res[key][Op.eq] = value;
        });

        return res;
    }
}

export const OperatorSqlOptions = {
    [OperatorType.EQUAL]: Op.eq,
    [OperatorType.NOT_EQUAL]: Op.ne,
    [OperatorType.CONTAIN]: Op.iRegexp,
    [OperatorType.NOT_CONTAIN]: Op.notIRegexp,
    [OperatorType.START_WITH]: Op.iRegexp,
    [OperatorType.END_WITH]: Op.iRegexp,
    [OperatorType.LESS_EQUAL]: Op.lte,
    [OperatorType.LESS_THAN]: Op.lt,
    [OperatorType.GREAT_EQUAL]: Op.gte,
    [OperatorType.GREAT_THAN]: Op.gt,
    [OperatorType.BETWEEN]: Op.between,
    [OperatorType.NOT_BETWEEN]: Op.notBetween,
    [OperatorType.INCLUDE]: Op.in,
    [OperatorType.NOT_INCLUDE]: Op.notIn,
};
