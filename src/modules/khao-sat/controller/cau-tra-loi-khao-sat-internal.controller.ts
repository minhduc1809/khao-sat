import { InternalController } from "@common/decorator/route.decorator";
import { CauTraLoiKhaoSatService } from "../service/cau-tra-loi-khao-sat.service";
import { MessagePattern, Transport } from "@nestjs/microservices";
import { User } from "@module/user/entities/user.entity";
import { CreateCauTraLoiKhaoSat } from "../dto/create-cau-tra-loi-khao-sat.dto";
import { GetManyQuery } from "@common/constant";
import {
    EnableDataPartition,
    RequireDataPartition,
} from "@common/decorator/auth.decorator";

@InternalController("cau-tra-loi-khao-sat")
@EnableDataPartition(true)
// @RequireDataPartition(true)
export class CauTraLoiKhaoSaoInternalController {
    constructor(
        private readonly cauTraLoiKhaoSatService: CauTraLoiKhaoSatService,
    ) {}

    @MessagePattern("cau-tra-loi-khao-sat/quiz", Transport.TCP)
    async traLoiBaiQuiz(data: { dto: CreateCauTraLoiKhaoSat; user: User }) {
        return this.cauTraLoiKhaoSatService.traLoiQuiz(data.user, data.dto);
    }

    @MessagePattern("cau-tra-loi-khao-sat/quiz/delete", Transport.TCP)
    async deleteQuiz(data: { id: string }) {
        return this.cauTraLoiKhaoSatService.deleteById(null, data.id);
    }

    @MessagePattern("cau-tra-loi-khao-sat/quiz/many", Transport.TCP)
    async getManyCauTraLoi(data: { condition: any; query: GetManyQuery }) {
        const res = await this.cauTraLoiKhaoSatService.getThongTinCauTraLoiMany(
            data.condition,
            data.query,
        );
        return res;
    }
}
