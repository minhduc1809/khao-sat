import { User } from "@module/user/entities/user.entity";
import { CreateFileDto } from "./create-file.dto";

export class CreateFileInternalDto extends CreateFileDto {
    user: string | User;
}
