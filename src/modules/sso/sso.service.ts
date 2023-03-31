import { AccessSsoJwtPayload } from "@module/auth/auth.interface";
import { AuthRepository } from "@module/auth/repository/auth-repository.interface";
import { Entity } from "@module/repository";
import { InjectRepository } from "@module/repository/common/repository";
import { SystemRole } from "@module/user/common/constant";
import { UserRepository } from "@module/user/repository/user-repository.interface";
import { Injectable } from "@nestjs/common";

@Injectable()
export class SsoService {
    constructor(
        @InjectRepository(Entity.USER)
        private readonly userRepository: UserRepository,
        @InjectRepository(Entity.AUTH)
        private readonly authRepository: AuthRepository,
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
}
