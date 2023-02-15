import { Configuration } from "@config/configuration";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
    MongooseModuleOptions,
    MongooseOptionsFactory,
} from "@nestjs/mongoose";

@Injectable()
export class MongooseConfigService implements MongooseOptionsFactory {
    constructor(private readonly configService: ConfigService<Configuration>) {}

    createMongooseOptions(): MongooseModuleOptions {
        const uri = this.configService.get("database.uri", { infer: true });
        if (uri) {
            return {
                uri,
                retryDelay: 5000,
            };
        } else {
            const { host, port, name, username, password } =
                this.configService.get("database", { infer: true });
            return {
                uri: `mongodb://${host}:${port}/${name}`,
                user: username,
                pass: password,
                authSource: "admin",
                directConnection: true,
                retryDelay: 5000,
            };
        }
    }
}
