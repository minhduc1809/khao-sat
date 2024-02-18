import { BadRequestException, PipeTransform } from "@nestjs/common";
import {
    ClassConstructor,
    instanceToPlain,
    plainToClass,
} from "class-transformer";
import { validateOrReject } from "class-validator";

export class RequestConditionPipe implements PipeTransform {
    constructor(private readonly schema: ClassConstructor<unknown>) {}

    async transform(value: string) {
        try {
            const plain = JSON.parse(value ?? "{}");
            let _id: string;
            if (typeof plain._id === "string") {
                _id = plain._id;
            }
            const condition: any = plainToClass(this.schema, plain);
            await validateOrReject(condition, {
                whitelist: true,
                stopAtFirstError: true,
            });
            const res = instanceToPlain(condition, {
                exposeUnsetFields: false,
            });
            if (_id) {
                Object.assign(res, { _id });
            }
            return res;
        } catch (err) {
            throw new BadRequestException("Error parsing condition");
        }
    }
}
