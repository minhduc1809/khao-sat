import { OmitType } from "@nestjs/swagger";
import { EntityDefinitionDto } from "./entity-definition.dto";

export class ExportDefinitionDto extends OmitType(EntityDefinitionDto, [
    "disableImport",
    "propertyTarget",
]) {
    fields: string[];
    labels: string[];
    children: ExportDefinitionDto[];
}
