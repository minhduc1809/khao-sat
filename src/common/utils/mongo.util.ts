import { ExportQueryDto } from "@common/dto/export-query.dto";
import { HydratedDocument, QueryOptions } from "mongoose";

export class MongoUtil {
    static convertExportQuery<E>(exportQuery: ExportQueryDto): {
        condition: any;
        query: QueryOptions<HydratedDocument<E>>;
    } {
        // TODO
        return null;
    }
}
