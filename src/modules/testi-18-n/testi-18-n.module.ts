import { Module } from "@nestjs/common";
import { RepositoryProvider } from "@module/repository/common/repository";
import { TransactionProvider } from "@module/repository/common/transaction";
import { Entity } from "@module/repository";
import { Testi18NService } from "@module/testi-18-n/services/testi-18-n.service";
import { Testi18NSqlRepository } from "@module/testi-18-n/repositories/testi-18-n-sql.repository";
import { SqlTransaction } from "@module/repository/sequelize/sql.transaction";
import { Testi18NController } from "@module/testi-18-n/controllers/testi-18-n.controller";
import { SequelizeModule } from "@nestjs/sequelize";
import { Testi18NModel } from "@module/testi-18-n/models/testi-18-n.model";

@Module({
    imports: [SequelizeModule.forFeature([Testi18NModel])],
    exports: [],
    providers: [
        Testi18NService,
        RepositoryProvider(Entity.TESTI_18_N, Testi18NSqlRepository),
        TransactionProvider(SqlTransaction),
    ],
    controllers: [Testi18NController],
})
export class Testi18NModule {}
