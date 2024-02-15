import { OperatorType, createUserPassword } from "@common/constant";
import { Configuration } from "@config/configuration";
import { ApiError } from "@config/exception/api-error";
import { BaseService } from "@config/service/base.service";
import { AccessJwtPayload } from "@module/auth/auth.interface";
import { Entity } from "@module/repository";
import { BaseTransaction } from "@module/repository/common/base-transaction.interface";
import { InjectRepository } from "@module/repository/common/repository";
import { InjectTransaction } from "@module/repository/common/transaction";
import { SettingKey } from "@module/setting/common/constant";
import { SettingService } from "@module/setting/setting.service";
import { ChangePasswordDto } from "@module/user/dto/change-password.dto";
import { CreateUserDto } from "@module/user/dto/create-user.dto";
import { UserRepository } from "@module/user/repository/user-repository.interface";
import { Injectable, Logger, OnApplicationBootstrap } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import bcrypt from "bcryptjs";
import { SystemRole } from "../common/constant";
import { User } from "../entities/user.entity";

@Injectable()
export class UserService
    extends BaseService<User, UserRepository>
    implements OnApplicationBootstrap
{
    constructor(
        @InjectRepository(Entity.USER)
        private readonly userRepository: UserRepository,
        private readonly settingService: SettingService,
        private readonly configService: ConfigService<Configuration>,
        @InjectTransaction()
        private readonly userTransaction: BaseTransaction,
    ) {
        super(userRepository, {
            notFoundCode: "error-user-not-found",
            transaction: userTransaction,
        });
    }

    async testUser() {
        const user = await this.userRepository.getOne(
            {
                $and: [
                    {
                        username: {
                            $eq: "admin",
                            $not: { $like: /Admsin/ },
                        },
                        $and: [
                            {
                                username: { $like: /admin/ },
                                __v: { $in: [0, 1, 2] },
                            },
                        ],
                    },
                ],
            },
            {
                filters: [
                    {
                        operator: OperatorType.OR,
                        filters: [
                            {
                                field: "username",
                                operator: OperatorType.LIKE,
                                values: ["ADsMIN"],
                            },
                            {
                                field: "username",
                                operator: OperatorType.LIKE,
                                values: ["admIn"],
                            },
                        ],
                    },
                    {
                        operator: OperatorType.OR,
                        filters: [
                            {
                                field: "username",
                                operator: OperatorType.LIKE,
                                values: ["ADsMIN"],
                            },
                            {
                                field: "username",
                                operator: OperatorType.LIKE,
                                values: ["admIn"],
                            },
                        ],
                    },
                ],
            },
        );
        return user;
    }

    async onApplicationBootstrap() {
        const setting = await this.settingService.getSettingValue(
            SettingKey.INIT_DATA,
        );
        const update = setting || {};
        if (!update.isAdminCreated) {
            update.isAdminCreated = true;
            const defaultAdminPassword = this.configService.get(
                "server.defaultAdminPassword",
                { infer: true },
            );
            await this.userRepository.create({
                username: "admin",
                email: "admin@administrator.com",
                password: await createUserPassword(defaultAdminPassword),
                systemRole: SystemRole.ADMIN,
                fullname: "Administrator",
            });
            Logger.verbose("Admin created");
            await this.settingService.setSettingValue(
                SettingKey.INIT_DATA,
                update,
            );
        }
    }

    async internalGetById(id: string) {
        return this.userRepository.getById(id);
    }

    async getMe(payload: AccessJwtPayload) {
        return this.userRepository.getById(payload.sub.user, {
            select: { password: 0 },
        });
    }

    async create(user: User, dto: CreateUserDto): Promise<User> {
        dto.password = await createUserPassword(dto.password);
        const t = await this.userTransaction.startTransaction();
        try {
            const res = await this.userRepository.create(dto, {
                transaction: t,
            });
            await this.userTransaction.commitTransaction(t);
            return res;
        } catch (err) {
            await this.userTransaction.abortTransaction(t);
            throw err;
        }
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
            password: dto.oldPass,
        });
        return res;
    }

    async comparePassword(user: User, password: string) {
        return bcrypt.compare(password, user.password);
    }
}
