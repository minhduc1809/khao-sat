import { OmitType, PartialType } from "@nestjs/swagger";
import { DataPartitionUser } from "../entities/data-partition-user.entity";

export class SyncDpUserDto extends OmitType(PartialType(DataPartitionUser), [
    "_id",
    "dataPartition",
]) {}
