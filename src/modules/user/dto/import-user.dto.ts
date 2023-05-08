import { OmitType } from "@nestjs/swagger";
import { User } from "../entities/user.entity";

export class ImportUserDto extends OmitType(User, ["_id", "password"]) {}
