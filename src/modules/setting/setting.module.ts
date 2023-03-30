import { Entity } from "@module/repository";
import { RepositoryProvider } from "@module/repository/common/repository";
import { Global, Module } from "@nestjs/common";
import { SettingMongoRepository } from "./repository/setting-mongo.repository";
import { SettingController } from "./setting.controller";
import { SettingService } from "./setting.service";

@Global()
@Module({
    providers: [
        SettingService,
        RepositoryProvider(Entity.SETTING, SettingMongoRepository),
    ],
    controllers: [SettingController],
    exports: [SettingService],
})
export class SettingModule {}
