import { Global, Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { SequelizeModel } from "./sequelize/common/sequelize-model";
import { SequelizeService } from "./sequelize/sequelize.service";
import MongooseSchemaProvider from "@module/repository/mongo/mongoose-model-provider";

import MongooseModel from "./mongo/mongoose-model";

@Global()
@Module({
    imports: [
        MongooseModel,
        // SequelizeModule.forFeature(SequelizeModel),
    ],
    providers: [
        ...MongooseSchemaProvider,
        // SequelizeService,
    ],
    exports: [
        MongooseModel,
        ...MongooseSchemaProvider,
        // SequelizeModule,
    ],
})
export class RepositoryModule {}
