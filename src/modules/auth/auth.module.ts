import { JwtStrategy } from "@module/auth/common/jwt.strategy";
import { AuthMongoRepository } from "@module/auth/repository/auth-mongo.repository";
import { Table } from "@module/repository";
import { RepositoryProvider } from "@module/repository/common/repository";
import { UserMongoRepository } from "@module/user/repository/user-mongo.repository";
import { UserModule } from "@module/user/user.module";
import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { AuthPublicController } from "./auth-public.controller";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";

@Module({
    imports: [JwtModule.register({}), UserModule],
    providers: [
        AuthService,
        RepositoryProvider(Table.AUTH, AuthMongoRepository),
        RepositoryProvider(Table.USER, UserMongoRepository),
        JwtStrategy,
    ],
    controllers: [AuthPublicController, AuthController],
})
export class AuthModule {}
