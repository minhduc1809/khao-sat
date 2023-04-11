import { PickType } from "@nestjs/swagger";
import { File } from "../entities/file.entity";

export class CreateFileTransformedDto extends PickType(File, ["isPublic"]) {}
