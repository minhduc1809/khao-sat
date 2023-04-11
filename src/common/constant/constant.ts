import { applyDecorators } from "@nestjs/common";
import { Prop } from "@nestjs/mongoose";
import { compare, hash } from "bcryptjs";
import { Types } from "mongoose";

export type ObjectID = Types.ObjectId;
export const ObjectID = Types.ObjectId;

export const StrObjectId = () =>
    applyDecorators(
        Prop({ type: String, default: () => new ObjectID().toString() }),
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

export const AllowMimeTypes: Array<{ ext: string; type: string }> = [
    { ext: "webp", type: "image/webp" },
    { ext: "bmp", type: "image/bmp" },
    { ext: "jpg", type: "image/jpg" },
    { ext: "jpeg", type: "image/jpeg" },
    { ext: "png", type: "image/png" },
    { ext: "gif", type: "image/gif" },
    { ext: "txt", type: "text/plain" },
    { ext: "pdf", type: "application/pdf" },
    { ext: "doc", type: "application/msword" },
    {
        ext: "docx",
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    },
    { ext: "xls", type: "application/vnd.ms-excel" },
    {
        ext: "xlsx",
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    },
    { ext: "ppt", type: "application/vnd.ms-powerpoint" },
    {
        ext: "pptx",
        type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    },
];
