import { RequestAuthData } from "@common/constant/class/request-auth-data";
import { AccessJwtPayload } from "@module/auth/auth.interface";
import { UserService } from "@module/user/service/user.service";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        private readonly userService: UserService,
        private readonly configService: ConfigService,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.get("jwt.secret"),
        });
    }

    validate(payload: AccessJwtPayload): RequestAuthData {
        const res = new RequestAuthData(payload, () => {
            return this.userService.internalGetById(payload.sub.user);
        });
        return res;
    }
}
