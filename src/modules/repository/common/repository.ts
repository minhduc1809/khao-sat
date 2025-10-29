import { BaseEntity } from "@common/interface/base-entity.interface";
import { CommonProviderService } from "@module/common-provider/common-provider.service";
import { DpConfig } from "@module/data-partition/common/type";
import { Inject, Provider, Type } from "@nestjs/common";
import { getModelToken } from "@nestjs/mongoose";
import { EntityValue } from "..";
import { MongoRepository } from "../mongo/mongo.repository";
import { BaseRepository } from "./base-repository.interface";

export const RepositoryProviderName = (name: string) => `${name}BaseRepository`;
// export const RepositoryProvider = (
//     name: string,
//     repository: Type<any>,
// ): Provider => {
//     return { provide: RepositoryProviderName(name), useClass: repository };
// };
export const RepositoryProvider = (
    name: EntityValue,
    repository: Type<any>,
    options?: {
        dpConfig?: DpConfig;
    },
): Provider => {
    return {
        provide: RepositoryProviderName(name),
        useFactory: async (
            // sequelizeService: SequelizeService,
            model: any,
            cps: CommonProviderService,
        ) => {
            let res: BaseRepository<BaseEntity>;
            if (repository.prototype instanceof MongoRepository) {
                res = new repository(model);
            }
            // if (repository.prototype instanceof SqlRepository) {
            //     res = new repository(sequelizeService?.getModelEntity(name));
            // }
            if (res) {
                res.setEntity(name);
                res.setDpConfig(options?.dpConfig || {});
                res.cps = cps;
            }
            return res;
        },
        inject: [
            // SequelizeService,
            getModelToken(name),
            CommonProviderService,
        ],
    };
};
export const InjectRepository = (name: string) =>
    Inject(RepositoryProviderName(name));
