import { BaseService } from "@config/service/base.service";
import { Entity } from "@module/repository";
import { BaseTransaction } from "@module/repository/common/base-transaction.interface";
import { InjectRepository } from "@module/repository/common/repository";
import { InjectTransaction } from "@module/repository/common/transaction";
import { Injectable } from "@nestjs/common";
import { AuditLog } from "./entities/audit-log.entity";
import { AuditLogRepository } from "./repository/audit-log-repository.interface";

@Injectable()
export class AuditLogService extends BaseService<AuditLog, AuditLogRepository> {
    constructor(
        @InjectRepository(Entity.AUDIT_LOG)
        private readonly auditLogRepository: AuditLogRepository,
        @InjectTransaction()
        private readonly transaction: BaseTransaction,
    ) {
        super(auditLogRepository, { transaction });
    }
}
