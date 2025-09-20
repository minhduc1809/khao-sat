import { CommonClsState } from "@common/interface/common-cls-state";
import { BaseService } from "@config/service/base.service";
import { InjectTcpClient } from "@module/microservice/tcp/tcp-client.provider";
import { Entity } from "@module/repository";
import { InjectRepository } from "@module/repository/common/repository";
import { User } from "@module/user/entities/user.entity";
import { Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { ClsService } from "nestjs-cls";
import { lastValueFrom } from "rxjs";
import { DataPartitionUser } from "../entities/data-partition-user.entity";
import { DataPartition } from "../entities/data-partition.entity";
import { DataPartitionUserRepository } from "../repository/data-partition-user-repository.interface";
import { DataPartitionService } from "./data-partition.service";

@Injectable()
export class DataPartitionUserService extends BaseService<
    DataPartitionUser,
    DataPartitionUserRepository
> {
    constructor(
        @InjectRepository(Entity.DATA_PARTITION_USER)
        private readonly dataPartitionUserRepository: DataPartitionUserRepository,
        @InjectTcpClient("core")
        private readonly coreTcpClient: ClientProxy,
        private readonly dataPartitionService: DataPartitionService,
        private readonly clsService: ClsService<CommonClsState>,
    ) {
        super(dataPartitionUserRepository);
    }

    async getOneDpUser(
        dataPartitionCode: string,
        userId: string,
    ): Promise<DataPartition> {
        const model = this.clsService.get("model");
        switch (model) {
            case "core": {
                const res = await lastValueFrom<DataPartitionUser>(
                    this.coreTcpClient.send("data-partition-user/get-one", {
                        conditions: { dataPartitionCode, userId },
                        query: { population: [{ path: "dataPartition" }] },
                    }),
                );
                return res?.dataPartition;
            }
            case "local":
            default: {
                const res = await this.dataPartitionUserRepository.getOne(
                    {
                        dataPartitionCode,
                        userId,
                    },
                    { population: [{ path: "dataPartition" }] },
                );
                return res?.dataPartition;
            }
        }
    }

    async getOneDpUserRootPath(dataPartitionCode: string, userId: string) {
        const model = this.clsService.get("model");
        switch (model) {
            case "core": {
                const res = await lastValueFrom<DataPartition[]>(
                    this.coreTcpClient.send(
                        "data-partition-user/get-root-path",
                        { dataPartitionCode, userId },
                    ),
                );
                return res;
            }
            case "local":
            default: {
                const res = await this.dataPartitionUserRepository.getOne(
                    {
                        dataPartitionCode,
                        userId,
                    },
                    { population: [{ path: "dataPartition" }] },
                );
                return this.dataPartitionService.getRootPath(
                    res?.dataPartition,
                );
            }
        }
    }

    async getOneDpUserSubtree(dataPartitionCode: string, userId: string) {
        const model = this.clsService.get("model");
        switch (model) {
            case "core": {
                const res = await lastValueFrom<DataPartition[]>(
                    this.coreTcpClient.send("data-partition-user/get-subtree", {
                        dataPartitionCode,
                        userId,
                    }),
                );
                return res;
            }
            case "local":
            default: {
                const res = await this.dataPartitionUserRepository.getOne(
                    {
                        dataPartitionCode,
                        userId,
                    },
                    { population: [{ path: "dataPartition" }] },
                );
                return this.dataPartitionService.getSubtree(res?.dataPartition);
            }
        }
    }

    async getManyMe(user: User) {
        return this.dataPartitionUserRepository.getMany(
            { userId: user.ssoId },
            { population: [{ path: "dataPartition" }] },
        );
    }
}
