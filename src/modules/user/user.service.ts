import { User } from "@common/entities/user.entity";
import { ApiError } from "@config/exception/api-error";
import { Table } from "@config/repository";
import { InjectRepository } from "@config/repository/common/repository.decorator";
import { BaseService } from "@config/service/base.service";
import { createUserPassword } from "@constant/user";
import { UserMongoRepository } from "@module/repository/user-mongo.repository";
import { ChangePasswordDto } from "@module/user/dto/change-password.dto";
import { Injectable } from "@nestjs/common";
import bcrypt from "bcryptjs";

@Injectable()
export class UserService extends BaseService<User, UserMongoRepository> {
  constructor(
    @InjectRepository(Table.USER)
    private readonly userRepository: UserMongoRepository,
  ) {
    super(userRepository, { notFoundCode: "error-user-not-found" });
  }

  async comparePassword(user: User, password: string) {
    return bcrypt.compare(password, user.password);
  }

  async changePasswordMe(user: User, dto: ChangePasswordDto) {
    const correctOldPassword = await this.comparePassword(user, dto.oldPass);
    if (!correctOldPassword) {
      throw ApiError.badRequest("error-old-password-wrong");
    }
    user.password = await createUserPassword(dto.newPass);
    const res = await this.userRepository.updateById(user._id, {
      $set: { password: dto.oldPass },
    });
    return res;
  }
}
