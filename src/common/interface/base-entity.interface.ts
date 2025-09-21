import { DATA_PARTITION_FIELD } from "@module/data-partition/common/constant";

export interface BaseEntity {
    _id: string;
    ma?: any;
    externalId?: string;
    tenantId?: string;
    createdAt?: Date;
    updatedAt?: Date;
    [DATA_PARTITION_FIELD]?: string;
}
