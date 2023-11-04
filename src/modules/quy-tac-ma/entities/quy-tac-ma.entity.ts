import { BaseEntity } from "@common/interface/base-entity.interface";
import { Type } from "class-transformer";
import { IsString, ValidateNested } from "class-validator";
import { CauHinhMa } from "./cau-hinh-ma.entity";

export class QuyTacMa implements BaseEntity {
    _id: string;

    @IsString()
    ten: string;

    @IsString()
    nguon: string;

    @ValidateNested({ each: true })
    @Type(() => CauHinhMa)
    cauHinh: CauHinhMa[];
}
