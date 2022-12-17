import { MongooseConfigService } from "@config/mongo/mongoose-config.service";
import { MongooseModule } from "@nestjs/mongoose";
import * as Schemas from "./schema";

const MongoModelModule = MongooseModule.forFeature(
  Object.values(Schemas).map((schema) => ({
    name: schema.get("collection"),
    schema,
  })),
);

export { MongooseConfigService, MongoModelModule };
