import { OneSignalUserMongoRepository } from "@module/one-signal/repository/one-signal-user-mongo.repository";
import { Table } from "@module/repository";
import { RepositoryProvider } from "@module/repository/common/repository";
import { Module } from "@nestjs/common";
import { OneSignalService } from "./one-signal.service";
import { OneSignalController } from "./one-signal.controller";
import { OneSignalClient } from "@module/one-signal/provider/one-signal-client.provider";

@Module({
  providers: [
    OneSignalService,
    OneSignalClient,
    RepositoryProvider(Table.ONE_SIGNAL_USER, OneSignalUserMongoRepository),
  ],
  controllers: [OneSignalController],
})
export class OneSignalModule {}
