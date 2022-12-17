import { User } from "@common/entities/user.entity";
import { OmitType } from "@nestjs/swagger";

export class CreateUserDto extends OmitType(User, ["_id"]) {}
