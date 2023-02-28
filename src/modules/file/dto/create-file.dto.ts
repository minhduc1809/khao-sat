import { PickType } from "@nestjs/swagger";
import { File } from "../entities/file.entity";

export class CreateFileDto extends PickType(File, [
    "name",
    "description",
    "authorName",
]) {}
