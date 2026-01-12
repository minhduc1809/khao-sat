import { OmitType } from "@nestjs/swagger";
import { Testi18N } from "@module/testi-18-n/entities/testi-18-n.entity";

export class CreateTesti18NDto extends OmitType(Testi18N, ["_id"]) {}
