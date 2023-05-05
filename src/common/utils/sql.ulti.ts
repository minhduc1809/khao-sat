import { OperatorSqlOptions, OperatorType } from "@common/constant";
import { CommonQueryDto } from "@common/dto/common-query.dto";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { QueryCondition } from "@module/repository/common/base-repository.interface";
import { ImportDataType } from "@module/repository/common/constant";
import { FindAttributeOptions, Op, Order, WhereOptions } from "sequelize";
import { StringUtil } from "./string.util";

export class SqlUtil {
    static getAttributes(
        select: CommonQueryDto["select"],
    ): FindAttributeOptions {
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

    static getOrder(sort: CommonQueryDto["sort"]): Order {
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
        filters: CommonQueryDto["filters"],
    ): WhereOptions<E> {
        const res = {};
        filters?.forEach((item) => {
            if (!(item.field in res)) res[item.field] = {};
            if (item.values && item.values.length) {
                const regex = StringUtil.regexMatch(item.values[0].toString());
                switch (item.operator) {
                    // 4 phép so sánh string thì sẽ dùng REGEX
                    case OperatorType.CONTAIN:
                    case OperatorType.NOT_CONTAIN: {
                        res[item.field][OperatorSqlOptions[item.operator]] =
                            regex;
                        break;
                    }
                    case OperatorType.START_WITH: {
                        res[item.field][
                            OperatorSqlOptions[item.operator]
                        ] = `^${regex}`;
                        break;
                    }
                    case OperatorType.END_WITH: {
                        res[item.field][
                            OperatorSqlOptions[item.operator]
                        ] = `${regex}$`;
                        break;
                    }
                    // LƯU Ý: Phép equal, not eual không áp dụng regex nên bắt buộc chuỗi kí tự phải chính xác theo case-sensitive
                    case OperatorType.EQUAL:
                    case OperatorType.NOT_EQUAL:
                    case OperatorType.LESS_EQUAL:
                    case OperatorType.LESS_THAN:
                    case OperatorType.GREAT_EQUAL:
                    case OperatorType.GREAT_THAN: {
                        res[item.field][OperatorSqlOptions[item.operator]] =
                            item.values[0];
                        break;
                    }
                    case OperatorType.BETWEEN:
                    case OperatorType.NOT_BETWEEN:
                    case OperatorType.INCLUDE:
                    case OperatorType.NOT_INCLUDE: {
                        res[item.field][OperatorSqlOptions[item.operator]] =
                            item.values;
                        break;
                    }
                    case OperatorType.NOT_NULL: {
                        res[item.field][Op.not] = null;
                        break;
                    }
                    case OperatorType.NULL: {
                        res[item.field][Op.is] = null;
                        break;
                    }
                    default: {
                        res[item.field][Op.eq] = item.values[0];
                        break;
                    }
                }
            }
        });
        // Các điều kiện trong condition sẽ quan trọng hơn, mặc định operator là Equal
        Object.entries(condition).map(([key, value]) => {
            res[key] = { [Op.eq]: value };
        });

        return res;
    }
    static convertImportDataType(instance: string): ImportDataType {
        switch (instance) {
            case "CHAR":
            case "CITEXT":
            case "ENUM":
            case "STRING":
            case "TEXT":
            case "UUID":
            case "UUIDV1":
            case "UUIDV4": {
                return "string";
            }

            case "INTEGER":
            case "MEDIUMINT":
            case "TINYINT":
            case "BIGINT": {
                return "integer";
            }

            case "FLOAT":
            case "DOUBLE":
            case "DECIMAL":
            case "REAL": {
                return "float";
            }

            case "BOOLEAN": {
                return "boolean";
            }

            case "NOW":
            case "DATE":
            case "DATEONLY":
            case "TIME": {
                return "date";
            }

            default: {
                return "string";
            }
        }
    }
}
