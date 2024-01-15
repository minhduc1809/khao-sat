import { QueueName } from "@common/constant";
import { Entity } from "@module/repository";
import {
    RepositoryProvider,
    RepositoryProviderName,
} from "@module/repository/common/repository";
import { TransactionProvider } from "@module/repository/common/transaction";
import { MongoTransaction } from "@module/repository/mongo/mongo.transaction";
import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { AuditLogController } from "./audit-log.controller";
import { AuditLogProcessor } from "./audit-log.process";
import { AuditLogMongoRepository } from "./repository/audit-log-mongo.repository";
import { AuditLogService } from "./audit-log.service";

@Module({
    imports: [BullModule.registerQueue({ name: QueueName.AUDIT_LOG })],
    providers: [
        AuditLogService,
        RepositoryProvider(Entity.AUDIT_LOG, AuditLogMongoRepository),
        TransactionProvider(MongoTransaction),
        AuditLogProcessor,
    ],
    exports: [RepositoryProviderName(Entity.AUDIT_LOG), BullModule],
    controllers: [AuditLogController],
})
export class AuditLogModule {}
