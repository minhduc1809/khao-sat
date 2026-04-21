import { BaseService } from "@config/service/base.service";
import { ThongTinNguoiTao } from "@module/ke-hoach-hoat-dong-nam/entities/thong-tin-nguoi-tao.entity";
import { Entity } from "@module/repository";
import { BaseQueryOption } from "@module/repository/common/base-repository.interface";
import { InjectRepository } from "@module/repository/common/repository";
import { User } from "@module/user/entities/user.entity";
import { Injectable } from "@nestjs/common";
import { CreateDmCauHoiKhaoSatDto } from "../dto/dm-cau-hoi-khao-sat/create-dm-cau-hoi-khao-sat.dto";
import { DmCauHoiKhaoSat } from "../entities/dm-cau-hoi-khao-sat.entity";
import { DmCauHoiKhaoSatRepository } from "../repository/dm-cau-hoi-khao-sat.repository";

@Injectable()
export class DmCauHoiKhaoSatService extends BaseService<
    DmCauHoiKhaoSat,
    DmCauHoiKhaoSatRepository
> {
    constructor(
        @InjectRepository(Entity.DM_CAU_HOI_KHAO_SAT)
        private readonly dmCauHoiKhaoSatRepository: DmCauHoiKhaoSatRepository,
    ) {
        super(dmCauHoiKhaoSatRepository);
    }

    async create(
        user: User,
        dto: CreateDmCauHoiKhaoSatDto,
        options?: BaseQueryOption<unknown>,
    ): Promise<DmCauHoiKhaoSat> {
        const hoTen =
            user.fullname ||
            [user.lastname, user.firstname].filter(Boolean).join(" ") ||
            user.username;
        Object.assign(dto, {
            thongTinNguoiTao: {
                nhanSuSsoId: user.ssoId,
                ten: hoTen,
                maCanBo: user.username,
            } as ThongTinNguoiTao,
        });
        return this.dmCauHoiKhaoSatRepository.create(dto);
    }
}
