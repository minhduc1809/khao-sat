import { OneSignalUser } from "@common/entities/one-signal-user.entity";
import { PickType } from "@nestjs/swagger";

export class UpdateOneSignalUserDto extends PickType(OneSignalUser, [
    "playerId",
]) {}
