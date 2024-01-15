import { QueueName } from "@common/constant";
import { Entity } from "@module/repository";
import {
    RepositoryProvider,
    RepositoryProviderName,
} from "@module/repository/common/repository";
import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { AuditLogController } from "./audit-log.controller";
import { AuditLogProcessor } from "./audit-log.process";
import { AuditLogSqlRepository } from "./repository/audit-log-sql.repository";

@Module({
    imports: [BullModule.registerQueue({ name: QueueName.AUDIT_LOG })],
    providers: [
        RepositoryProvider(Entity.AUDIT_LOG, AuditLogSqlRepository),
        AuditLogProcessor,
    ],
    exports: [RepositoryProviderName(Entity.AUDIT_LOG), BullModule],
    controllers: [AuditLogController],
})
export class AuditLogModule {}
