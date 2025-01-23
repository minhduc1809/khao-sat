import { BaseEntity } from "@common/interface/base-entity.interface";
import { CommonClsState } from "@common/interface/common-cls-state";
import { BaseService } from "@config/service/base.service";
import { Entity } from "@module/repository";
import { BaseRepositoryOption } from "@module/repository/common/base-repository.interface";
import { InjectRepository } from "@module/repository/common/repository";
import { Injectable } from "@nestjs/common";
import { ClsService } from "nestjs-cls";
import { DataPartition } from "./entities/data-partition.entity";
import { DataPartitionRepository } from "./repository/data-partition-repository.interface";

@Injectable()
export class DataPartitionService extends BaseService<
    DataPartition,
    DataPartitionRepository
> {
    constructor(
        @InjectRepository(Entity.DATA_PARTITION)
        private readonly dataPartitionRepository: DataPartitionRepository,
        private readonly clsService: ClsService<CommonClsState>,
    ) {
        super(dataPartitionRepository);
    }

    async getPartitionMapping<E extends BaseEntity>(
        option: BaseRepositoryOption<E>["dataPartition"],
    ): Promise<Partial<Record<keyof E, any>>> {
        option = option || {};
        if (option.enable) {
            const dataPartition = this.clsService.get("dataPartition");
            return Object.keys(option).reduce((data, key) => {
                return Object.assign(data, {
                    [option[key]]: dataPartition[key],
                });
            }, {});
        }
        return {};
    }
}
