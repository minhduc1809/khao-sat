import { PartialType } from "@nestjs/swagger";
import { CreateTesti18NDto } from "@module/testi-18-n/dto/create-testi-18-n.dto";

export class UpdateTesti18NDto extends PartialType(CreateTesti18NDto) {}
