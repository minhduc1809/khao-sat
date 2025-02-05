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
    ): Partial<Record<keyof E, string>> {
        option = option || { mapping: null };
        const dataPartition: Partial<DataPartition> =
            this.clsService.get("dataPartition") || {};
        const res = (
            option.mapping ? { [option.mapping]: dataPartition.ma } : {}
        ) as Partial<Record<keyof E, string>>;
        return res;
    }
}
