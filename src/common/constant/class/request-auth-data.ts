import { AccessJwtPayload } from "@module/auth/auth.interface";
import { User } from "@common/entities/user.entity";

export class RequestAuthData {
    constructor(
        private payload: AccessJwtPayload,
        private userQuery: () => Promise<User>,
    ) {}

    getPayload() {
        return this.payload;
    }

    getUserQuery() {
        return this.userQuery;
    }
}
