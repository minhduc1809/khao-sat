import { BaseEntity } from "@common/interface/base-entity.interface";
import { CommonClsState } from "@common/interface/common-cls-state";
import { BaseRepositoryOption } from "@module/repository/common/base-repository.interface";
import { Injectable } from "@nestjs/common";
import { ClsService } from "nestjs-cls";
import { DataPartition } from "../entities/data-partition.entity";

@Injectable()
export class DataPartitionInternalService {
    constructor(private readonly clsService: ClsService<CommonClsState>) {}

    getCurrentDataPartition<E extends BaseEntity>(
        option: BaseRepositoryOption<E>["dataPartition"],
    ): Pick<BaseEntity, "dataPartitionCode"> {
        if (!option?.enable) {
            return {};
        }
        const dataPartition: Partial<DataPartition> =
            this.clsService.get("dataPartition") || {};
        return dataPartition ? { dataPartitionCode: dataPartition.ma } : {};
    }
}
