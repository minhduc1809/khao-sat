import { BaseEntity } from "@common/interface/base-entity.interface";
import { CommonClsState } from "@common/interface/common-cls-state";
import { BaseRepositoryOption } from "@module/repository/common/base-repository.interface";
import { Injectable } from "@nestjs/common";
import { ClsService } from "nestjs-cls";
import { DataPartition } from "../entities/data-partition.entity";

@Injectable()
export class DataPartitionInternalService {
    constructor(private readonly clsService: ClsService<CommonClsState>) {}

    getPartitionMapping<E extends BaseEntity>(
        option: BaseRepositoryOption<E>["dataPartition"],
    ): Partial<Record<keyof E, any>> {
        option = option || { mapping: {} };
        const dataPartition: Partial<DataPartition> =
            this.clsService.get("dataPartition") || {};
        const res = Object.keys(dataPartition)
            .filter((key) => key in option.mapping)
            .reduce((data, key) => {
                return Object.assign(data, {
                    [option.mapping[key]]: dataPartition[key],
                });
            }, {});
        return res;
    }
}
