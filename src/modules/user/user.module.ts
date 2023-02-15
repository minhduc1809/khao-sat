import { Table } from "@module/repository";
import { RepositoryProvider } from "@module/repository/common/repository";
import { UserMongoRepository } from "@module/user/repository/user-mongo.repository";
import { Module } from "@nestjs/common";
import { UserController } from "./user.controller";
import { UserService } from "./user.service";

@Module({
    controllers: [UserController],
    providers: [
        UserService,
        RepositoryProvider(Table.USER, UserMongoRepository),
    ],
    exports: [UserService],
})
export class UserModule {}
