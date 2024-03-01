import { SetMetadata } from "@nestjs/common";
import { AuditLog } from "../entities/audit-log.entity";

export type AuditLogProps = Partial<
    Pick<AuditLog, "uId" | "uCode" | "uName" | "uEmail" | "action" | "logBody">
>;

export const UseAuditLog = (props: AuditLogProps = {}) =>
    SetMetadata("audit-log", props);
