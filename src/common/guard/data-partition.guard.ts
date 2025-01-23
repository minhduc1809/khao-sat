import { RequestAuthData } from "@common/constant/class/request-auth-data";
import { CommonClsState } from "@common/interface/common-cls-state";
import { ApiError } from "@config/exception/api-error";
import { AccessSsoJwtPayload } from "@module/auth/auth.interface";
import { DataPartitionUserService } from "@module/data-partition/data-partition-user.service";
import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Request } from "express";
import { ClsService } from "nestjs-cls";

@Injectable()
export class DataPartitionGuard implements CanActivate {
    constructor(
        private readonly dataPartitionUserService: DataPartitionUserService,
        private readonly clsService: ClsService<CommonClsState>,
    ) {}

    async canActivate(context: ExecutionContext) {
        const req = context.switchToHttp().getRequest<Request>();
        const dataPartitionCode =
            req.headers["x-data-partition-code"]?.toString();
        if (dataPartitionCode) {
            const requestAuth = req.user;
            if (requestAuth instanceof RequestAuthData) {
                const payload = requestAuth.getPayload() as AccessSsoJwtPayload;
                const dataPartitionUser =
                    await this.dataPartitionUserService.getOne(
                        null,
                        {
                            dataPartitionCode,
                            userId: payload.sub,
                        },
                        { population: [{ path: "dataPartition" }] },
                    );
                if (dataPartitionUser?.dataPartition) {
                    this.clsService.set(
                        "dataPartition",
                        dataPartitionUser.dataPartition,
                    );
                    return true;
                }
            }
            throw ApiError.Forbidden("error-forbidden");
        } else {
            return true;
        }
    }
}
