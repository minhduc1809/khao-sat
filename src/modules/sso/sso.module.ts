import { Entity } from "@module/repository";
import { RepositoryProvider } from "@module/repository/common/repository";
import { UserMongoRepository } from "@module/user/repository/user-mongo.repository";
import { Global, Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { SsoController } from "./sso.controller";
import { SsoService } from "./sso.service";

@Global()
@Module({
    imports: [JwtModule.register({})],
    providers: [
        SsoService,
        RepositoryProvider(Entity.USER, UserMongoRepository),
    ],
    controllers: [SsoController],
    exports: [SsoService],
})
export class SsoModule {}
