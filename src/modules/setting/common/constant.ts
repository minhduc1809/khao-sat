import { Type } from "@nestjs/common";
import { SettingInitData } from "../entities/value/setting-init-data.entity";

export enum SettingKey {
    INIT_DATA = "INIT_DATA",
}

export const MAP_SETTING_ENTITY: { [key in SettingKey]?: Type<unknown> } = {
    [SettingKey.INIT_DATA]: SettingInitData,
};

export type SettingValue<T> = T extends SettingKey.INIT_DATA
    ? SettingInitData
    : Record<string, unknown>;
