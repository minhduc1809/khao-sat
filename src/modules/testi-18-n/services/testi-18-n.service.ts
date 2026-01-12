import { Injectable } from "@nestjs/common";
import { BaseService } from "@config/service/base.service";
import { Testi18NRepository } from "@module/testi-18-n/repositories/testi-18-n-repository.interface";
import { Testi18N } from "@module/testi-18-n/entities/testi-18-n.entity";
import { InjectRepository } from "@module/repository/common/repository";
import { Entity } from "@module/repository";

@Injectable()
export class Testi18NService extends BaseService<Testi18N, Testi18NRepository> {
    constructor(
        @InjectRepository(Entity.TESTI_18_N)
        private readonly testi18NRepository: Testi18NRepository,
    ) {
        super(testi18NRepository);
    }
}
