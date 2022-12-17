import { compare, hash } from "bcryptjs";

export enum Gender {
  FEMALE = "Female",
  MALE = "Male",
}

export const createUserPassword = async (password: string) =>
  hash(password, 10);
export const compareUserPassword = async (password: string, hash: string) =>
  compare(password, hash);
