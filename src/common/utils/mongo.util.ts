import { ExportQueryDto } from "@common/dto/export-query.dto";
import { PopulationDto } from "@common/dto/population.dto";
import { HydratedDocument, PopulateOptions, QueryOptions } from "mongoose";

class MongoUtilLoader {
    convertExportQuery<E>(exportQuery: ExportQueryDto): {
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

    getPopulate(population: PopulationDto[]): PopulateOptions[] {
        if (population) {
            return population.map((option) => ({
                path: option.path,
                select: option.fields,
                populate: this.getPopulate(option.population),
            }));
        }
    }
}

export const MongoUtil: MongoUtilLoader =
    global.MongoUtil || (global.MongoUtil = new MongoUtilLoader());
