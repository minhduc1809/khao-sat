import { SystemRole } from "@common/constant";
import { RequestAuthData } from "@common/constant/class/request-auth-data";
import { User } from "@common/entities/user.entity";
import { JwtAuthGuard } from "@common/guard/jwt-auth.guard";
import { SystemRoleGuard } from "@common/guard/system-role.guard";
import { ApiError } from "@config/exception/api-error";
import { AccessJwtPayload } from "@module/auth/auth.interface";
import {
    applyDecorators,
    createParamDecorator,
    ExecutionContext,
    SetMetadata,
    UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth } from "@nestjs/swagger";
import { Request } from "express";

export const AllowSystemRoles = (...systemRoles: SystemRole[]) => {
    return SetMetadata("system-roles", systemRoles);
};

export const Authorization = () =>
    applyDecorators(UseGuards(JwtAuthGuard, SystemRoleGuard), ApiBearerAuth());

export const ReqPayload = createParamDecorator(
    async (prop: keyof AccessJwtPayload, ctx: ExecutionContext) => {
        const request = ctx.switchToHttp().getRequest<Request>();
        if (request.user instanceof RequestAuthData) {
            const requestAuth = request.user as RequestAuthData;
            const payload = requestAuth.getPayload();
            return prop ? payload && payload[prop] : payload;
        }
        return undefined;
    },
);

export const ReqUser = createParamDecorator(
    async (prop: keyof User, ctx: ExecutionContext) => {
        const request = ctx.switchToHttp().getRequest<Request>();
        let user: any;
        if (request.user instanceof RequestAuthData) {
            const requestAuth = request.user as RequestAuthData;
            user = await requestAuth.getUserQuery()();
            if (!user) {
                throw ApiError.Unauthorized("error-unauthorized");
            }
        } else {
            user = request.user;
        }
        return prop ? user && user[prop] : user;
    },
);
