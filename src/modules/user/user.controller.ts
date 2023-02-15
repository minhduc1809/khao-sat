import { User } from "@common/entities/user.entity";
import { BaseControllerFactory } from "@config/controller/base-controller-factory";
import { ChangePasswordDto } from "@module/user/dto/change-password.dto";
import { CreateUserDto } from "@module/user/dto/create-user.dto";
import { UpdateUserDto } from "@module/user/dto/update-user.dto";
import { UserConditionDto } from "@module/user/dto/user-condition.dto";
import { UserService } from "@module/user/user.service";
import { Body, Controller, Put } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";

@Controller("user")
@ApiTags("user")
export class UserController extends BaseControllerFactory<User>(
    User,
    UserConditionDto,
    CreateUserDto,
    UpdateUserDto,
) {
    constructor(private readonly userService: UserService) {
        super(userService);
    }

    @Put("me/password")
    async changePasswordMe(@Body() dto: ChangePasswordDto) {
        return this.userService.changePasswordMe(null, dto);
    }
}
