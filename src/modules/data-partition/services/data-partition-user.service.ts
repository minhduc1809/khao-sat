import { Configuration } from "@config/configuration";
import { BaseService } from "@config/service/base.service";
import { InjectTcpClient } from "@module/microservice/tcp/tcp-client.provider";
import { Entity } from "@module/repository";
import { InjectRepository } from "@module/repository/common/repository";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ClientProxy } from "@nestjs/microservices";
import { lastValueFrom } from "rxjs";
import { DataPartitionUser } from "../entities/data-partition-user.entity";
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
        private readonly configService: ConfigService<Configuration>,
    ) {
        super(dataPartitionUserRepository);
    }

    async getOneDpUser(
        dataPartitionCode: string,
        userId: string,
    ): Promise<DataPartitionUser> {
        const tcp = this.configService.get("microservice.tcp", { infer: true });
        const core =
            tcp.host === tcp.client.core.host &&
            tcp.port === tcp.client.local.port;
        if (core) {
            return this.dataPartitionUserRepository.getOne({
                dataPartitionCode,
                userId,
            });
        } else {
            return lastValueFrom(
                this.qldtTcpClient.send("data-partition-user/get-one", {
                    conditions: { dataPartitionCode, userId },
                    query: { population: [{ path: "dataPartition" }] },
                }),
            );
        }
    }
}
