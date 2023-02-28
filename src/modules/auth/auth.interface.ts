import { SystemRole } from "@module/user/common/constant";
import { ClientPlatform } from "./common/constant";

export interface AccessJwtPayload {
    jti: string;
    sub: {
        auth: string;
        user: string;
        username: string;
        platform: ClientPlatform;
        systemRole: SystemRole;
    };
    exp?: number;
}

export interface RefreshJwtPayload {
    jti: string;
    sub: {
        auth: string;
        user: string;
        username: string;
        platform: ClientPlatform;
    };
    exp?: number;
}
