import { AccessSsoJwtPayload } from "@module/auth/auth.interface";

export enum SsoRole {
    QUAN_TRI_VIEN = "QUAN_TRI_VIEN",
    CAN_BO = "CAN_BO",
    HOC_VIEN = "HOC_VIEN",
    PHU_HUYNH = "PHU_HUYNH",
}

export const DEFAULT_SSO_ROLES = [SsoRole.QUAN_TRI_VIEN, SsoRole.CAN_BO];
export const ALL_SSO_ROLES = Object.values(SsoRole);

const getSsoRoles = (payload: AccessSsoJwtPayload): string[] => {
    return ((payload as any)?.ssoRoles ?? []) as string[];
};

export const isCanBo = (payload: AccessSsoJwtPayload) =>
    getSsoRoles(payload).includes(SsoRole.CAN_BO) ||
    getSsoRoles(payload).includes(SsoRole.QUAN_TRI_VIEN);

export const isNguoiHoc = (payload: AccessSsoJwtPayload) =>
    (getSsoRoles(payload).includes(SsoRole.HOC_VIEN) ||
        getSsoRoles(payload).includes(SsoRole.PHU_HUYNH)) &&
    !isCanBo(payload);
