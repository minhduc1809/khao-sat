import { DefaultModules, DefaultProviders } from "@config/module/config";
import { IncrementModule } from "@module/increment/increment.module";
import { Module } from "@nestjs/common";
import { AuthModule } from "./modules/auth/auth.module";
import { FileModule } from "./modules/file/file.module";
import { NotificationModule } from "./modules/notification/notification.module";
import { OneSignalModule } from "./modules/one-signal/one-signal.module";
import { SettingModule } from "./modules/setting/setting.module";
import { SsoModule } from "./modules/sso/sso.module";
import { TopicModule } from "./modules/topic/topic.module";
import { UserModule } from "./modules/user/user.module";
import { RedisModule } from "@module/redis/redis.module";
import { ImportSessionModule } from "./modules/import-session/import-session.module";

@Module({
    imports: [
        ...DefaultModules,
        AuthModule,
        UserModule,
        OneSignalModule,
        NotificationModule,
        TopicModule,
        FileModule,
        SettingModule,
        RedisModule,
        SsoModule,
        IncrementModule,
        ImportSessionModule,
    ],
    providers: [...DefaultProviders],
})
export class AppModule {}
