export class EntityDefinitionDto {
    field: string;
    label: string;
    enum?: Array<string | number>;
    propertyTarget?: any;
    type: any;
    required?: boolean;
    example?: string;
    disableImport?: boolean;
}
