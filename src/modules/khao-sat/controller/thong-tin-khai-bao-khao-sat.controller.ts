import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { ThongTinKhaiBaoKhaoSat } from "../entities/thong-tin-khai-bao-khao-sat.entity";
import { BaseControllerFactory } from "@config/controller/base-controller-factory";
import { ThongTinKhaiBaoKhaoSatService } from "../service/thong-tin-khai-bao-khao-sat.service";
import { ThongTinKhaiBaoKhaoSatConditionDto } from "../dto/thong-tin-khai-bao-khao-sat/thong-tin-khai-bao-khao-sat-condition.dto";
import { CreateThongTinKhaiBaoKhaoSatDto } from "../dto/thong-tin-khai-bao-khao-sat/create-thong-tin-khai-bao-khao-sat.dto";
import { UpdateThongTinKhaiBaoKhaoSatDto } from "../dto/thong-tin-khai-bao-khao-sat/update-thong-tin-khai-bao-khao-sat.dto";
import { DPQueryScope } from "@common/constant";

@Controller("thong-tin-khai-bao-khao-sat")
@ApiTags("Thong tin khai bao khao sat")
export class ThongTinKhaiBaoKhaoSatController extends BaseControllerFactory(
    ThongTinKhaiBaoKhaoSat,
    ThongTinKhaiBaoKhaoSatConditionDto,
    CreateThongTinKhaiBaoKhaoSatDto,
    UpdateThongTinKhaiBaoKhaoSatDto,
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
        private readonly thongTinKhaiBaoKhaoSatService: ThongTinKhaiBaoKhaoSatService,
    ) {
        super(thongTinKhaiBaoKhaoSatService);
    }
}
