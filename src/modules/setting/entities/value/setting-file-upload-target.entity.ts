import { IsEnum, IsOptional, IsString, IsUrl } from "class-validator";

export enum FileUploadTargetMode {
    DEFAULT = "DEFAULT",
    INTERNAL_FILE_STORAGE = "INTERNAL_FILE_STORAGE",
}

export class SettingFileUploadTarget {
    @IsEnum(FileUploadTargetMode)
    mode: FileUploadTargetMode;

    @IsOptional()
    @IsString()
    @IsUrl({ require_tld: false })
    internalUrl?: string;
}


