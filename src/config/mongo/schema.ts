import { User } from "@common/entities/user.entity";
import { SchemaFactory } from "@nestjs/mongoose";

export const UserSchema = SchemaFactory.createForClass(User);
