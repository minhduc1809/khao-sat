import { applyDecorators } from "@nestjs/common";
import { Prop } from "@nestjs/mongoose";
import { compare, hash } from "bcryptjs";
import { IsString } from "class-validator";
import { Types } from "mongoose";

export type ObjectID = Types.ObjectId;
export const ObjectID = Types.ObjectId;

export const StrObjectId = () =>
  applyDecorators(
    IsString(),
    Prop({ type: String, default: () => new ObjectID().toString() }),
  );

export const createUserPassword = async (password: string) =>
  hash(password, 10);
export const compareUserPassword = async (password: string, hash: string) =>
  compare(password, hash);
