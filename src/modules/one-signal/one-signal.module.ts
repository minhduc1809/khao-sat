import { QueueName } from "@common/constant";
import { AuthSqlRepository } from "@module/auth/repository/auth-sql.repository";
import { OneSignalClient } from "@module/one-signal/provider/one-signal-client.provider";
import { OneSignalProcessor } from "@module/one-signal/provider/one-signal.process";
import { Entity } from "@module/repository";
import { RepositoryProvider } from "@module/repository/common/repository";
import { UserTopicMongoRepository } from "@module/topic/repository/user-topic-mongo.repository";
import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { OneSignalController } from "./one-signal.controller";
import { OneSignalService } from "./one-signal.service";
import { OneSignalUserSqlRepository } from "./repository/one-signal-user-sql.repository";

@Module({
    imports: [BullModule.registerQueue({ name: QueueName.ONE_SIGNAL })],
    providers: [
        OneSignalService,
        OneSignalClient,
        OneSignalProcessor,
        RepositoryProvider(Entity.ONE_SIGNAL_USER, OneSignalUserSqlRepository),
        RepositoryProvider(Entity.USER_TOPIC, UserTopicMongoRepository),
        RepositoryProvider(Entity.AUTH, AuthSqlRepository),
    ],
    controllers: [OneSignalController],
    exports: [OneSignalService],
})
export class OneSignalModule {}
