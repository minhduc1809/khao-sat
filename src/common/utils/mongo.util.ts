import { ImportDataType } from "@module/repository/common/constant";

export class MongoUtil {
    static convertImportDataType(instance: string): ImportDataType {
        switch (instance) {
            case "ObjectId":
            case "String":
            case "UUID": {
                return "string";
            }
            case "Number":
            case "Decimal128": {
                return "float";
            }
            case "Boolean": {
                return "boolean";
            }
            case "Date": {
                return "date";
            }
            default: {
                return "string";
            }
        }
    }
}
