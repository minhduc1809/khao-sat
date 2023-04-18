import { AuthMongoRepository } from "@module/auth/repository/auth-mongo.repository";
import { Table } from "@module/repository";
import { RepositoryProvider } from "@module/repository/common/repository";
import { UserMongoRepository } from "@module/user/repository/user-mongo.repository";
import { Global, Module } from "@nestjs/common";
import { SsoController } from "./sso.controller";
import { SsoService } from "./sso.service";

@Global()
@Module({
    providers: [
        SsoService,
        RepositoryProvider(Table.USER, UserMongoRepository),
        RepositoryProvider(Table.AUTH, AuthMongoRepository),
    ],
    controllers: [SsoController],
    exports: [SsoService],
})
export class SsoModule {}
