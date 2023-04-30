import { Global, Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { SequelizeModel } from "./sequelize/common/sequelize-model";
import { SequelizeInitService } from "./sequelize/sequelize-init.service";

@Global()
@Module({
    imports: [
        // MongooseModel,
        SequelizeModule.forFeature(SequelizeModel),
    ],
    providers: [
        // ...MongooseSchemaProvider,
        SequelizeInitService,
    ],
    exports: [
        // MongooseModel,
        // ...MongooseSchemaProvider,
        SequelizeModule,
    ],
})
export class RepositoryModule {}
