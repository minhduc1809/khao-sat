import { Entity } from "@module/repository";
import { RepositoryProvider } from "@module/repository/common/repository";
import { Module } from "@nestjs/common";
import { UserSqlRepository } from "./repository/user-sql.repository";
import { UserController } from "./user.controller";
import { UserService } from "./user.service";

@Module({
    controllers: [UserController],
    providers: [
        UserService,
        RepositoryProvider(Entity.USER, UserSqlRepository),
    ],
    exports: [UserService],
})
export class UserModule {}
