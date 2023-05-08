import { ApiRecordResponse } from "@common/decorator/api.decorator";
import { ReqPayload } from "@common/decorator/auth.decorator";
import { BaseControllerFactory } from "@config/controller/base-controller-factory";
import { AccessJwtPayload } from "@module/auth/auth.interface";
import { ChangePasswordDto } from "@module/user/dto/change-password.dto";
import { CreateUserDto } from "@module/user/dto/create-user.dto";
import { UpdateUserDto } from "@module/user/dto/update-user.dto";
import { UserConditionDto } from "@module/user/dto/user-condition.dto";
import { UserService } from "@module/user/user.service";
import { Body, Controller, Get, Put } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { ImportUserDto } from "./dto/import-user.dto";
import { User } from "./entities/user.entity";

@Controller("user")
@ApiTags("user")
export class UserController extends BaseControllerFactory<User>(
    User,
    UserConditionDto,
    CreateUserDto,
    UpdateUserDto,
    {
        import: { enable: true, dto: ImportUserDto },
    },
) {
    constructor(private readonly userService: UserService) {
        super(userService);
    }

    @Get("me")
    @ApiRecordResponse(User)
    async getMe(@ReqPayload() payload: AccessJwtPayload) {
        return this.userService.getMe(payload);
    }

    @Put("me/password")
    @ApiRecordResponse(User)
    async changePasswordMe(@Body() dto: ChangePasswordDto) {
        return this.userService.changePasswordMe(null, dto);
    }
}
