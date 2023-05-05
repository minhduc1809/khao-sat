import { ImportDataType } from "../common/constant";

export class ImportDefinitionDto {
    field: string;
    title: string;
    required: boolean;
    // type: ImportDataType;
    type: string;
}
