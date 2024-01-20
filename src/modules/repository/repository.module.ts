import { Global, Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { SequelizeModel } from "./sequelize/common/sequelize-model";

@Global()
@Module({
    imports: [
        // MongooseModel,
        SequelizeModule.forFeature(SequelizeModel),
    ],
    providers: [
        // ...MongooseSchemaProvider,
    ],
    exports: [
        // MongooseModel,
        // ...MongooseSchemaProvider,
        SequelizeModule,
    ],
})
export class RepositoryModule {}
