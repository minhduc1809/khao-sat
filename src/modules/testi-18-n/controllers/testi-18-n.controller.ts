import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { BaseControllerFactory } from "@config/controller/base-controller-factory";
import { Testi18NService } from "@module/testi-18-n/services/testi-18-n.service";
import { Testi18N } from "@module/testi-18-n/entities/testi-18-n.entity";
import { Testi18NConditionDto } from "@module/testi-18-n/dto/testi-18-n-condition.dto";
import { CreateTesti18NDto } from "@module/testi-18-n/dto/create-testi-18-n.dto";
import { UpdateTesti18NDto } from "@module/testi-18-n/dto/update-testi-18-n.dto";
import { AllowSystemRoles } from "@common/decorator/auth.decorator";
import { SystemRole } from "@module/user/common/constant";

@Controller("testi-18-n")
@ApiTags("testi-18-n")
export class Testi18NController extends BaseControllerFactory<Testi18N>(
    Testi18N,
    Testi18NConditionDto,
    CreateTesti18NDto,
    UpdateTesti18NDto,
) {
    constructor(private readonly testi18NService: Testi18NService) {
        super(testi18NService);
    }
}
