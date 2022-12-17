import { Table } from "@config/repository";
import { RepositoryProvider } from "@config/repository/common/repository.decorator";
import { UserMongoRepository } from "@module/repository/user-mongo.repository";
import { Module } from "@nestjs/common";
import { UserController } from "./user.controller";
import { UserService } from "./user.service";

@Module({
  controllers: [UserController],
  providers: [
    UserService,
    { provide: RepositoryProvider(Table.USER), useClass: UserMongoRepository },
  ],
})
export class UserModule {}
