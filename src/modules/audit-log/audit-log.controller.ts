import { BaseControllerFactory } from "@config/controller/base-controller-factory";
import { Controller } from "@nestjs/common";
import { ApiTags, OmitType, PartialType } from "@nestjs/swagger";
import { AuditLogService } from "./audit-log.service";
import { AuditLog } from "./entities/audit-log.entity";

@Controller("audit-log")
@ApiTags("Audit log")
export class AuditLogController extends BaseControllerFactory(
    AuditLog,
    PartialType(AuditLog),
    OmitType(AuditLog, ["_id"]),
    OmitType(PartialType(AuditLog), ["_id"]),
    {
        routes: {
            // create: {
            //     enable: false,
            // },
            updateById: {
                enable: false,
            },
            deleteById: {
                enable: false,
            },
        },
        import: {
            enable: false,
        },
        authorize: false,
    },
) {
    constructor(private readonly auditLogService: AuditLogService) {
        super(auditLogService);
    }
}
