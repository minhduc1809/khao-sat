import { Configuration, Environment } from "@config/configuration";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
    SequelizeModuleOptions,
    SequelizeOptionsFactory,
} from "@nestjs/sequelize";
import { Dialect } from "sequelize";
import { DataType } from "sequelize-typescript";
import { SequelizeModel } from "./common/sequelize-model";

@Injectable()
export class SequelizeConfigService implements SequelizeOptionsFactory {
    constructor(private readonly configService: ConfigService<Configuration>) {}
    createSequelizeOptions(): SequelizeModuleOptions {
        const {
            type,
            host,
            port,
            username,
            password,
            schema,
            database,
            maxPool,
        } = this.configService.get("sql", { infer: true });
        const environment = this.configService.get("server.env", {
            infer: true,
        });
        const timezone = this.configService.get("server.timezone", {
            infer: true,
        });
        return {
            dialect: type as Dialect,
            host,
            port,
            username,
            password,
            schema,
            database,
            models: SequelizeModel,
            pool: {
                max: maxPool,
            },
            autoLoadModels: true,
            logging: environment !== Environment.PRODUCTION,
            synchronize: environment !== Environment.PRODUCTION,
            sync: {
                alter: true,
            },
            dialectOptions: {
                useUTC: false,
            },
            timezone,
            hooks: {
                beforeDefine: (attribute, options) => {
                    attribute.dataPartitionCode = {
                        type: DataType.STRING,
                    };
                    Object.assign(options, {
                        indexes: [
                            ...(options.indexes || []),
                            { fields: ["dataPartitionCode"] },
                        ],
                    });
                },
            },
        };
    }
}
