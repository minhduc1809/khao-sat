import { RequestAuthData } from "@common/constant/class/request-auth-data";
import { Configuration } from "@config/configuration";
import { AccessSsoJwtPayload } from "@module/auth/auth.interface";
import { InjectRedisClient } from "@module/redis/redis-client.provider";
import { SsoService } from "@module/sso/sso.service";
import {
    CanActivate,
    ExecutionContext,
    Injectable,
    InternalServerErrorException,
    UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Request } from "express";
import { Redis } from "ioredis";
import * as jose from "jose";
import fetch from "node-fetch";

@Injectable()
export class JwtSsoGuard implements CanActivate {
    private JWKS_CERTS_KEY = "jwts:certs";
    constructor(
        private readonly configService: ConfigService<Configuration>,
        private readonly ssoService: SsoService,
        @InjectRedisClient()
        private readonly redis: Redis,
    ) {}

    private async getCerts() {
        let certs = await this.redis.get(this.JWKS_CERTS_KEY);
        try {
            if (!certs) {
                const { jwksUri } = this.configService.get("sso", {
                    infer: true,
                });
                if (!jwksUri) {
                    throw new InternalServerErrorException();
                }
                certs = await fetch(jwksUri).then(async (res) =>
                    JSON.stringify(await res.json()),
                );
                this.redis.set(this.JWKS_CERTS_KEY, certs, "EX", 4);
            }
            return JSON.parse(certs);
        } catch (err) {
            throw new InternalServerErrorException();
        }
    }

    async canActivate(context: ExecutionContext) {
        const req = context.switchToHttp().getRequest<Request>();
        const bearer = req.headers.authorization;
        let success = true;
        if (bearer && bearer.substring(0, 7).toLowerCase() === "bearer ") {
            // Lấy token và verify với JWKS
            const token = bearer.substring(7);
            const certs = await this.getCerts();
            const JWKS = jose.createLocalJWKSet(certs);
            try {
                // Map payload SSO
                const { payload } = await jose.jwtVerify(token, JWKS);
                const {
                    usernameField,
                    emailField,
                    firstNameField,
                    lastNameField,
                } = this.configService.get("sso", { infer: true });

                const ssoPayload: AccessSsoJwtPayload = {
                    jti: payload.jti,
                    iat: payload.iat,
                    sub: payload.sub,
                    scope: String(payload.scope),
                    username:
                        payload[usernameField] &&
                        String(payload[usernameField]).toLowerCase(),
                    email:
                        payload[emailField] &&
                        String(payload[emailField]).toLowerCase(),
                    firstName:
                        payload[firstNameField] &&
                        String(payload[firstNameField]).trim(),
                    lastName:
                        payload[lastNameField] &&
                        String(payload[lastNameField]).trim(),
                };

                // Khởi tạo RequestAuthData
                const requestAuthData = new RequestAuthData(ssoPayload, () => {
                    return this.ssoService.initUser(ssoPayload);
                });
                req.user = requestAuthData;
            } catch (err) {
                success = false;
            }
        } else {
            success = false;
        }
        if (success) {
            return true;
        } else {
            throw new UnauthorizedException();
        }
    }
}
