import { QueueName } from "@common/constant";
import { Entity } from "@module/repository";
import {
    RepositoryProvider,
    RepositoryProviderName,
} from "@module/repository/common/repository";
import { TransactionProvider } from "@module/repository/common/transaction";
import { SqlTransaction } from "@module/repository/sequelize/sql.transaction";
import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { AuditLogController } from "./audit-log.controller";
import { AuditLogProcessor } from "./audit-log.process";
import { AuditLogService } from "./audit-log.service";
import { AuditLogMongoRepository } from "./repository/audit-log-mongo.repository";
import { AuditLogSqlRepository } from "./repository/audit-log-sql.repository";

@Module({
    imports: [BullModule.registerQueue({ name: QueueName.AUDIT_LOG })],
    providers: [
        RepositoryProvider(Entity.AUDIT_LOG, AuditLogSqlRepository),
        AuditLogService,
        RepositoryProvider(Entity.AUDIT_LOG, AuditLogMongoRepository),
        TransactionProvider(SqlTransaction),
        AuditLogProcessor,
    ],
    exports: [RepositoryProviderName(Entity.AUDIT_LOG), BullModule],
    controllers: [AuditLogController],
})
export class AuditLogModule {}
