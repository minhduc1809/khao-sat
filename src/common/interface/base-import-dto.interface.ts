import { Type } from "@nestjs/common";

export interface BaseImportDto<D = Type<any>> {
    rows: D[];
}
