import { JwtStrategy } from "@module/auth/common/jwt.strategy";
import { Entity } from "@module/repository";
import { RepositoryProvider } from "@module/repository/common/repository";
import { TransactionProvider } from "@module/repository/common/transaction";
import { SqlTransaction } from "@module/repository/sequelize/sql.transaction";
import { UserSqlRepository } from "@module/user/repository/user-sql.repository";
import { UserModule } from "@module/user/user.module";
import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { AuthPublicController } from "./auth-public.controller";
import { AuthService } from "./auth.service";
import { AuthSqlRepository } from "./repository/auth-sql.repository";
import { AuthController } from "./auth.controller";

@Module({
    imports: [JwtModule.register({}), UserModule],
    providers: [
        AuthService,
        RepositoryProvider(Entity.AUTH, AuthSqlRepository),
        RepositoryProvider(Entity.USER, UserSqlRepository),
        TransactionProvider(SqlTransaction),
        JwtStrategy,
    ],
    controllers: [AuthPublicController, AuthController],
})
export class AuthModule {}
