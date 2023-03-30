import { Configuration } from "@config/configuration";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
    SequelizeModuleOptions,
    SequelizeOptionsFactory,
} from "@nestjs/sequelize";
import { Dialect } from "sequelize";
import { UserModel } from "./model/user.model";

@Injectable()
export class SequelizeConfigService implements SequelizeOptionsFactory {
    constructor(private readonly configService: ConfigService<Configuration>) {}
    createSequelizeOptions(): SequelizeModuleOptions {
        const { type, host, port, username, password, schema, database } =
            this.configService.get("sql", { infer: true });
        return {
            dialect: type as Dialect,
            host,
            port,
            username,
            password,
            schema,
            database,
            models: [UserModel],
            synchronize: true,
        };
    }
}
