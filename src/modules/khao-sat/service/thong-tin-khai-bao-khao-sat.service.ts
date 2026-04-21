import { BaseService } from "@config/service/base.service";
import { Entity } from "@module/repository";
import { InjectRepository } from "@module/repository/common/repository";
import { Injectable } from "@nestjs/common";
import { ThongTinKhaiBaoKhaoSatRepository } from "../repository/thong-tin-khai-bao-khao-sat-repository.interface";
import { ThongTinKhaiBaoKhaoSat } from "../entities/thong-tin-khai-bao-khao-sat.entity";

@Injectable()
export class ThongTinKhaiBaoKhaoSatService extends BaseService<
    ThongTinKhaiBaoKhaoSat,
    ThongTinKhaiBaoKhaoSatRepository
> {
    constructor(
        @InjectRepository(Entity.THONG_TIN_KHAI_BAO_KHAO_SAT)
        private readonly thongTinKhaiBaoKhaoSatRepository: ThongTinKhaiBaoKhaoSatRepository,
    ) {
        super(thongTinKhaiBaoKhaoSatRepository);
    }
}
