import { Configuration } from "@config/configuration";
import { AccessSsoJwtPayload } from "@module/auth/auth.interface";
import { Entity } from "@module/repository";
import { InjectRepository } from "@module/repository/common/repository";
import { SystemRole } from "@module/user/common/constant";
import { UserRepository } from "@module/user/repository/user-repository.interface";
import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class SsoService {
    constructor(
        @InjectRepository(Entity.USER)
        private readonly userRepository: UserRepository,
        private readonly configService: ConfigService<Configuration>,
        private readonly jwtService: JwtService,
    ) {}

    async getUser(payload: AccessSsoJwtPayload) {
        return this.userRepository.getOne({ username: payload.username });
    }

    async initUser(payload: AccessSsoJwtPayload) {
        let res = await this.getUser(payload);
        if (!res) {
            res = await this.userRepository.create({
                ssoId: payload.sub,
                username: payload.username,
                email: payload.email,
                firstname: payload.firstName,
                lastname: payload.lastName,
                fullname: [payload.lastName, payload.firstName]
                    .filter(Boolean)
                    .join(" "),
                systemRole: SystemRole.USER,
            });
        }
        return res;
    }

    async verify(bearer: string): Promise<AccessSsoJwtPayload> {
        if (!bearer || bearer.substring(0, 7).toLowerCase() !== "bearer ") {
            throw new UnauthorizedException();
        }

        try {
            const token = bearer.substring(7).trim();
            const { secret } = this.configService.get("jwt", {
                infer: true,
            });
            return this.jwtService.verify<AccessSsoJwtPayload>(token, {
                secret,
            });
        } catch {
            throw new UnauthorizedException();
        }
    }
}
