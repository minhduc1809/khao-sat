import { RequestAuthData } from "@common/constant/class/request-auth-data";
import { AccessSsoJwtPayload } from "@module/auth/auth.interface";
import { SsoService } from "@module/sso/sso.service";
import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
} from "@nestjs/common";
import { Request } from "express";

@Injectable()
export class JwtSsoGuard implements CanActivate {
    constructor(private readonly ssoService: SsoService) {}

    async canActivate(context: ExecutionContext) {
        const req = context.switchToHttp().getRequest<Request>();
        const bearer = req.headers.authorization;
        try {
            const payload = await this.ssoService.verify(bearer);
            const requestAuthData = new RequestAuthData(
                payload as AccessSsoJwtPayload,
                () => this.ssoService.initUser(payload as AccessSsoJwtPayload),
            );
            req.user = requestAuthData;
            return true;
        } catch {
            throw new UnauthorizedException();
        }
    }
}
