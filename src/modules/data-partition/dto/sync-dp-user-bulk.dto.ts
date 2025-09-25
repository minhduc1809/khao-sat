import { Type } from "class-transformer";
import { ValidateNested } from "class-validator";
import { SyncDpUserDto } from "./sync-dp-user.dto";

export class SyncDpUserBulkDto {
    @Type(() => SyncDpUserBulkDto)
    @ValidateNested({ each: true })
    bulk: SyncDpUserDto[];
}
