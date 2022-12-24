import { TransformResponseInterceptor } from "@common/interceptor/transform-response.interceptor";
import { HttpExceptionFilter } from "@config/exception/http-exception.filter";
import { MongooseConfigService } from "@module/repository/mongo/mongoose-config.service";
import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { APP_FILTER, APP_INTERCEPTOR } from "@nestjs/core";
import { MongooseModule } from "@nestjs/mongoose";
import { AcceptLanguageResolver, I18nModule, QueryResolver } from "nestjs-i18n";
import path from "path";
import configuration from "./config/configuration";
import { AuthModule } from "./modules/auth/auth.module";
import { OneSignalModule } from "./modules/one-signal/one-signal.module";
import { RepositoryModule } from "./modules/repository/repository.module";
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
    ConfigModule.forRoot({
      load: [configuration],
      isGlobal: true,
    }),
    MongooseModule.forRootAsync({
      useClass: MongooseConfigService,
      inject: [ConfigService],
    }),
    RepositoryModule,
    AuthModule,
    UserModule,
    OneSignalModule,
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
