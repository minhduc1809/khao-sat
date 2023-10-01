export class EntityDefinitionDto {
    field: string;
    label: string;
    enum?: Array<string | number | boolean>;
    propertyTarget?: any;
    type: any;
    required?: boolean;
    example?: string | number | boolean;
    disableImport?: boolean;
}
