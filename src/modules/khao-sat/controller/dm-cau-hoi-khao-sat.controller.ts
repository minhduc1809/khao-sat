import { BaseControllerFactory } from "@config/controller/base-controller-factory";
import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CreateDmCauHoiKhaoSatDto } from "../dto/dm-cau-hoi-khao-sat/create-dm-cau-hoi-khao-satdto";
import { DmCauHoiKhaoSatConditionDto } from "../dto/dm-cau-hoi-khao-sat/dm-cau-hoi-khao-sat-condition.dto";
import { UpdateDmCauHoiKhaoSatDto } from "../dto/dm-cau-hoi-khao-sat/update-dm-cau-hoi-khao-sat.dto";
import { DmCauHoiKhaoSat } from "../entities/dm-cau-hoi-khao-sat.entity";
import { DmCauHoiKhaoSatService } from "../service/dm-cau-hoi-khai-bao-khao-sat.service";
import { DPQueryScope } from "@common/constant";

@Controller("dm-cau-hoi-khao-sat")
@ApiTags("DM Cau hoi khao sat")
export class DmCauHoiKhaoSatController extends BaseControllerFactory(
    DmCauHoiKhaoSat,
    DmCauHoiKhaoSatConditionDto,
    CreateDmCauHoiKhaoSatDto,
    UpdateDmCauHoiKhaoSatDto,
    {
        dataPartition: { enable: true },
        routes: {
            create: {
                dataPartition: {
                    queryScope: DPQueryScope.ROOT_PATH,
                },
            },
        },
    },
) {
    constructor(
        private readonly dmCauHoiKhaoSatService: DmCauHoiKhaoSatService,
    ) {
        super(dmCauHoiKhaoSatService);
    }
}
