import { applyDecorators } from "@nestjs/common";
import { Prop } from "@nestjs/mongoose";
import { compare, hash } from "bcryptjs";
import { Types } from "mongoose";
import { Column } from "sequelize-typescript";

export type ObjectID = Types.ObjectId;
export const ObjectID = Types.ObjectId;

export const StrObjectId = () =>
    applyDecorators(
        Prop({ type: String, default: () => new ObjectID().toString() }),
        Column({
            primaryKey: true,
            defaultValue: () => new ObjectID().toString(),
        }) as PropertyDecorator,
    );

export const createUserPassword = async (password: string) =>
    hash(password, 10);
export const compareUserPassword = async (
    password: string,
    hashPassword: string,
) => compare(password, hashPassword);

export const MAX_TOPIC_SUBSCRIPTION = 5000;

export enum QueueName {
    ONE_SIGNAL = "OneSignal",
}

export enum OperatorType {
    EQUAL = "eq",
    NOT_EQUAL = "ne",
    CONTAIN = "contain",
    NOT_CONTAIN = "notcon",
    START_WITH = "start",
    END_WITH = "end",
    LESS_EQUAL = "lte",
    GREAT_EQUAL = "gte",
    LESS_THAN = "lt",
    GREAT_THAN = "gt",
    BETWEEN = "between",
    NOT_BETWEEN = "notbet",
    INCLUDE = "include",
    NOT_INCLUDE = "notinc",
}
