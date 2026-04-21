import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { ApiExcludeController, ApiTags } from "@nestjs/swagger";
import { CauTraLoiKhaoSatService } from "../service/cau-tra-loi-khao-sat.service";
import { CreateCauTraLoiKhaoSatPublicDto } from "../dto/cau-tra-loi-khao-sat-public.dto";
import { EnableDataPartition } from "@common/decorator/auth.decorator";

@Controller("cau-tra-loi-khao-sat/public")
@ApiTags("Cau tra loi khao sat public")
@EnableDataPartition(true)
//@ApiExcludeController()
export class CauTraLoiKhaoSatPublicController {
    constructor(
        private readonly cauTraLoiKhaoSatService: CauTraLoiKhaoSatService,
    ) {}

    @Get("dot/:idDot")
    async getCauTraLoi(@Param("idDot") idDot: string) {
        return this.cauTraLoiKhaoSatService.getDotKhaoSatPublic(idDot);
    }

    @Post()
    async cauTraLoiKhaoSatPublic(
        @Body() body: CreateCauTraLoiKhaoSatPublicDto,
    ) {
        return this.cauTraLoiKhaoSatService.userCreatePublic(body);
    }
}
