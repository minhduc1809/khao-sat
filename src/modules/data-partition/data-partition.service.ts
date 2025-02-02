import { BaseEntity } from "@common/interface/base-entity.interface";
import { CommonClsState } from "@common/interface/common-cls-state";
import { BaseRepositoryOption } from "@module/repository/common/base-repository.interface";
import { Injectable } from "@nestjs/common";
import { ClsService } from "nestjs-cls";

@Injectable()
export class DataPartitionService {
    constructor(
        // @InjectRepository(Entity.DATA_PARTITION)
        // private readonly dataPartitionRepository: DataPartitionRepository,
        private readonly clsService: ClsService<CommonClsState>,
    ) {}

    async getPartitionMapping<E extends BaseEntity>(
        option: BaseRepositoryOption<E>["dataPartition"],
    ): Promise<Partial<Record<keyof E, any>>> {
        option = option || { mapping: {} };
        const dataPartition = this.clsService.get("dataPartition");
        return Object.keys(option.mapping).reduce((data, key) => {
            return Object.assign(data, {
                [option[key]]: dataPartition[key],
            });
        }, {});
    }
}
