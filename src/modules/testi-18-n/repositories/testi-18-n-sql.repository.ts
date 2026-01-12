import { SqlRepository } from "@module/repository/sequelize/sql.repository";
import { InjectModel } from "@nestjs/sequelize";
import { Testi18NRepository } from "@module/testi-18-n/repositories/testi-18-n-repository.interface";
import { Testi18N } from "@module/testi-18-n/entities/testi-18-n.entity";
import { Testi18NModel } from "@module/testi-18-n/models/testi-18-n.model";

export class Testi18NSqlRepository
    extends SqlRepository<Testi18N>
    implements Testi18NRepository
{
    constructor(
        @InjectModel(Testi18NModel)
        private readonly testi18NModel: typeof Testi18NModel,
    ) {
        super(testi18NModel);
    }
}
