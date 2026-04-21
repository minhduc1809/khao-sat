import { DPQueryScope, GetOneQuery } from "@common/constant";
import { InternalController } from "@common/decorator/route.decorator";
import { QueryCondition } from "@module/repository/common/base-repository.interface";
import { User } from "@module/user/entities/user.entity";
import { MessagePattern } from "@nestjs/microservices";
import { CreateCauTraLoiKhaoSat } from "../dto/create-cau-tra-loi-khao-sat.dto";
import { CauTraLoiKhaoSat } from "../entities/cau-tra-loi-khao-sat.entity";
import { KhaoSat } from "../entities/khao-sat.entity";
import { CauTraLoiKhaoSatService } from "../service/cau-tra-loi-khao-sat.service";
import { KhaoSatService } from "../service/khao-sat.service";
import {
    DataPartitionQueryScope,
    EnableDataPartition,
} from "@common/decorator/auth.decorator";

@InternalController("khao-sat")
@EnableDataPartition(true)
export class KhaoSatInternalController {
    constructor(
        private readonly khaoSatService: KhaoSatService,
        private readonly cauTraLoiKhaoSatService: CauTraLoiKhaoSatService,
    ) {}

    @DataPartitionQueryScope(DPQueryScope.SUBTREE)
    @MessagePattern("khao-sat/get-one")
    async getOne(data: {
        condition: QueryCondition<KhaoSat>;
        query: GetOneQuery<KhaoSat>;
    }) {
        const { condition, query } = data;
        return this.khaoSatService.getOne(null, condition, {
            ...query,
            enableDataPartition: false,
        });
    }

    @DataPartitionQueryScope(DPQueryScope.SUBTREE)
    @MessagePattern("khao-sat/cau-tra-loi/get-one")
    async getOneCauTraLoi(data: {
        condition: QueryCondition<CauTraLoiKhaoSat>;
        query: GetOneQuery<CauTraLoiKhaoSat>;
    }) {
        const { condition, query } = data;
        return this.cauTraLoiKhaoSatService.getOne(null, condition, {
            ...query,
            enableDataPartition: false,
        });
    }

    @MessagePattern("khao-sat/cau-tra-loi/user-create")
    async userCreateCauTraLoi(data: {
        user: User;
        dto: CreateCauTraLoiKhaoSat;
    }) {
        const { user, dto } = data;
        return this.cauTraLoiKhaoSatService.userCreate(user, dto);
    }
}
