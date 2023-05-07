import { ExportQueryDto } from "@common/dto/export-query.dto";
import { HydratedDocument, QueryOptions } from "mongoose";

export class MongoUtil {
    static convertExportQuery<E>(exportQuery: ExportQueryDto): {
        condition: any;
        query: QueryOptions<HydratedDocument<E>>;
    } {
        // TODO
        const condition: unknown = {};
        if (exportQuery.ids) {
            Object.assign(condition, { _id: { $in: exportQuery.ids } });
        } else if (exportQuery.query) {
            Object.assign(condition, {});
        }
        return {
            condition,
            query: exportQuery.query,
        };
    }
}
