import { MongoModelModule } from "@config/mongo";
import { Global, Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

@Global()
@Module({
  imports: [MongoModelModule],
  exports: [MongooseModule],
})
export class RepositoryModule {}
