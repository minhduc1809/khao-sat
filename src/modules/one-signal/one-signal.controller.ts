import { ApiRecordResponse } from "@common/decorator/api.decorator";
import {
    Authorization,
    ReqPayload,
    ReqUser,
} from "@common/decorator/auth.decorator";
import { OneSignalUser } from "@common/entities/one-signal-user.entity";
import { User } from "@common/entities/user.entity";
import { AccessJwtPayload } from "@module/auth/auth.interface";
import { UpdateOneSignalUserDto } from "@module/one-signal/dto/update-onesignal-user.dto";
import { OneSignalService } from "@module/one-signal/one-signal.service";
import { Body, Controller, Put } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";

@Controller("one-signal")
@ApiTags("one-signal")
@Authorization()
export class OneSignalController {
    constructor(private readonly oneSignalService: OneSignalService) {}

    @ApiRecordResponse(OneSignalUser)
    @Put("user")
    async updateOneSignalUser(
        @ReqUser() user: User,
        @ReqPayload() payload: AccessJwtPayload,
        @Body() dto: UpdateOneSignalUserDto,
    ) {
        return this.oneSignalService.updateOneSignalUser(user, payload, dto);
    }
}
