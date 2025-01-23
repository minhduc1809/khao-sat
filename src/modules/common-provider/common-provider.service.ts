import { DataPartitionService } from "@module/data-partition/data-partition.service";
import { Injectable } from "@nestjs/common";

@Injectable()
export class CommonProviderService {
    constructor(public readonly dataPartitionService: DataPartitionService) {}
}
