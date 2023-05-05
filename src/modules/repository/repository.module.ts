import { Global, Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { SequelizeModel } from "./sequelize/common/sequelize-model";
import { SequelizeService } from "./sequelize/sequelize.service";

@Global()
@Module({
    imports: [
        // MongooseModel,
        SequelizeModule.forFeature(SequelizeModel),
    ],
    providers: [
        // ...MongooseSchemaProvider,
        SequelizeService,
    ],
    exports: [
        // MongooseModel,
        // ...MongooseSchemaProvider,
        SequelizeModule,
    ],
})
export class RepositoryModule {}
