import { PartialType } from "@nestjs/swagger";
import { Testi18N } from "@module/testi-18-n/entities/testi-18-n.entity";

export class Testi18NConditionDto extends PartialType(Testi18N) {}
