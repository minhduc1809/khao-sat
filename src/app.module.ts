import { TransformResponseInterceptor } from "@common/interceptor/transform-response.interceptor";
import { HttpExceptionFilter } from "@config/exception/http-exception.filter";
import { RedisModule } from "@module/redis/redis.module";
import { MongooseConfigService } from "@module/repository/mongo/mongoose-config.service";
import { SequelizeConfigService } from "@module/repository/sequelize/sequelize-config.service";
import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { APP_FILTER, APP_INTERCEPTOR } from "@nestjs/core";
import { MongooseModule } from "@nestjs/mongoose";
import { SequelizeModule } from "@nestjs/sequelize";
import { AcceptLanguageResolver, I18nModule, QueryResolver } from "nestjs-i18n";
import path from "path";
import configuration from "./config/configuration";
import { AuthModule } from "./modules/auth/auth.module";
import { FileModule } from "./modules/file/file.module";
import { NotificationModule } from "./modules/notification/notification.module";
import { OneSignalModule } from "./modules/one-signal/one-signal.module";
import { RepositoryModule } from "./modules/repository/repository.module";
import { SettingModule } from "./modules/setting/setting.module";
import { SsoModule } from "./modules/sso/sso.module";
import { TopicModule } from "./modules/topic/topic.module";
import { UserModule } from "./modules/user/user.module";

@Module({
    imports: [
        I18nModule.forRoot({
            fallbackLanguage: "vi",
            loaderOptions: {
                path: path.join(__dirname, "/common/i18n/"),
                watch: true,
            },
            resolvers: [
                { use: QueryResolver, options: ["lang"] },
                AcceptLanguageResolver,
            ],
        }),
        RedisModule,
        BullModule.forRootAsync({
            useFactory: async (configService: ConfigService) => ({
                redis: {
                    host: configService.get<string>("redis.host"),
                    port: configService.get<number>("redis.port"),
                    password: configService.get<string>("redis.password"),
                },
            }),
            inject: [ConfigService],
        }),
        ConfigModule.forRoot({
            load: [configuration],
            isGlobal: true,
        }),
        MongooseModule.forRootAsync({
            useClass: MongooseConfigService,
            inject: [ConfigService],
        }),
        SequelizeModule.forRootAsync({
            useClass: SequelizeConfigService,
            inject: [ConfigService],
        }),
        RepositoryModule,
        AuthModule,
        UserModule,
        OneSignalModule,
        NotificationModule,
        TopicModule,
        FileModule,
        SettingModule,
        SsoModule,
    ],
    providers: [
        {
            provide: APP_FILTER,
            useClass: HttpExceptionFilter,
        },
        {
            provide: APP_INTERCEPTOR,
            useClass: TransformResponseInterceptor,
        },
    ],
})
export class AppModule {}
