import { RequestAuthData } from "@common/constant/class/request-auth-data";
import { AccessSsoJwtPayload } from "@module/auth/auth.interface";
import { UserService } from "@module/user/user.service";
import { Injectable, NotImplementedException } from "@nestjs/common";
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

<<<<<<< HEAD
    validate(payload: AccessSsoJwtPayload): RequestAuthData {
        // return new RequestAuthData(payload, () => {
        //     return this.userService.getById(null, payload.sub.user);
        // });
        throw new NotImplementedException(payload);
=======
    validate(payload: AccessJwtPayload): RequestAuthData {
        return new RequestAuthData(payload, () => {
            return this.userService.internalGetById(payload.sub.user);
        });
>>>>>>> sequelize
    }
}
