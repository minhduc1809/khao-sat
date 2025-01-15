import { GetPageQuery } from "@common/constant";
import { BaseService } from "@config/service/base.service";
import { Entity } from "@module/repository";
import { QueryCondition } from "@module/repository/common/base-repository.interface";
import { BaseTransaction } from "@module/repository/common/base-transaction.interface";
import { InjectRepository } from "@module/repository/common/repository";
import { InjectTransaction } from "@module/repository/common/transaction";
import { User } from "@module/user/entities/user.entity";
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

    async getPageMe(
        user: User,
        condition: QueryCondition<AuditLog>,
        query: GetPageQuery<AuditLog>,
    ) {
        condition.uId = user._id;
        return this.getPage(user, condition, query);
    }
}
