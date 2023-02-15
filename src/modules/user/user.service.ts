import { createUserPassword } from "@common/constant";
import { User } from "@common/entities/user.entity";
import { ApiError } from "@config/exception/api-error";
import { BaseService } from "@config/service/base.service";
import { Table } from "@module/repository";
import { InjectRepository } from "@module/repository/common/repository";
import { ChangePasswordDto } from "@module/user/dto/change-password.dto";
import { CreateUserDto } from "@module/user/dto/create-user.dto";
import { UserRepository } from "@module/user/repository/user-repository.interface";
import { Injectable } from "@nestjs/common";
import bcrypt from "bcryptjs";

@Injectable()
export class UserService extends BaseService<User, UserRepository> {
    constructor(
        @InjectRepository(Table.USER)
        private readonly userRepository: UserRepository,
    ) {
        super(userRepository, { notFoundCode: "error-user-not-found" });
    }

    async create(dto: CreateUserDto): Promise<User> {
        dto.password = await createUserPassword(dto.password);
        return this.userRepository.create(dto);
    }

    async changePasswordMe(user: User, dto: ChangePasswordDto) {
        const correctOldPassword = await this.comparePassword(
            user,
            dto.oldPass,
        );
        if (!correctOldPassword) {
            throw ApiError.BadRequest("error-old-password-wrong");
        }
        user.password = await createUserPassword(dto.newPass);
        const res = await this.userRepository.updateById(user._id, {
            $set: { password: dto.oldPass },
        });
        return res;
    }

    async comparePassword(user: User, password: string) {
        return bcrypt.compare(password, user.password);
    }
}
