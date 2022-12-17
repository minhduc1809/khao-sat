import { User } from "@common/entities/user.entity";
import { HydratedDocument } from "mongoose";

export type UserDocument = HydratedDocument<User>;
