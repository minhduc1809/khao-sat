import { File } from "@common/entities/file.entity";
import { PickType } from "@nestjs/swagger";

export class CreateFileDto extends PickType(File, [
    "name",
    "description",
    "authorName",
]) {}
