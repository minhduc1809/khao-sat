import { BaseService } from "@config/service/base.service";
import { InjectTcpClient } from "@module/microservice/tcp/tcp-client.provider";
import { Entity } from "@module/repository";
import { InjectRepository } from "@module/repository/common/repository";
import { Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { lastValueFrom } from "rxjs";
import { DataPartitionUser } from "../entities/data-partition-user.entity";
import { DataPartition } from "../entities/data-partition.entity";
import { DataPartitionUserRepository } from "../repository/data-partition-user-repository.interface";

@Injectable()
export class DataPartitionUserService extends BaseService<
    DataPartitionUser,
    DataPartitionUserRepository
> {
    constructor(
        @InjectRepository(Entity.DATA_PARTITION_USER)
        private readonly dataPartitionUserRepository: DataPartitionUserRepository,
        @InjectTcpClient("core")
        private readonly qldtTcpClient: ClientProxy,
    ) {
        super(dataPartitionUserRepository);
    }

    async getOneDpUser(
        dataPartitionCode: string,
        userId: string,
        option?: {
            model?: "local" | "core";
        },
    ): Promise<DataPartition> {
        switch (option?.model) {
            case "core": {
                return lastValueFrom(
                    this.qldtTcpClient.send("data-partition-user/get-one", {
                        conditions: { dataPartitionCode, userId },
                        query: { population: [{ path: "dataPartition" }] },
                    }),
                ).then((res: DataPartitionUser) => res?.dataPartition);
            }
            case "local":
            default: {
                return this.dataPartitionUserRepository
                    .getOne(
                        {
                            dataPartitionCode,
                            userId,
                        },
                        { population: [{ path: "dataPartition" }] },
                    )
                    ?.then((res) => res?.dataPartition);
            }
        }
    }
}
