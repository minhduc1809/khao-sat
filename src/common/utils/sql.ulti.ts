import { CommonQuery } from "@common/constant";
import { FindAttributeOptions, Order } from "sequelize";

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
}
