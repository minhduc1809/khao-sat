import { RequestAuthData } from "@common/constant/class/request-auth-data";
import { ApiRecordResponse } from "@common/decorator/api.decorator";
import { BaseControllerFactory } from "@config/controller/base-controller-factory";
import { CreateUserDto } from "@module/user/dto/create-user.dto";
import { UpdateUserDto } from "@module/user/dto/update-user.dto";
import { UserConditionDto } from "@module/user/dto/user-condition.dto";
import { UserService } from "@module/user/user.service";
import { Controller, Get, Req } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
<<<<<<< HEAD
import { Request } from "express";
=======
import { ImportUserDto } from "./dto/import-user.dto";
>>>>>>> sequelize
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
    async getMe(@Req() req: Request) {
        const authData = req.user as RequestAuthData;
        return this.userService.getMe(authData);
    }

    // @Put("me/password")
    // @ApiRecordResponse(User)
    // async changePasswordMe(@Body() dto: ChangePasswordDto) {
    //     return this.userService.changePasswordMe(null, dto);
    // }
}
