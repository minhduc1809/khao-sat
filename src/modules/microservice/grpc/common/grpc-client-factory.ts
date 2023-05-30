import { Configuration } from "@config/configuration";
import { ConfigService } from "@nestjs/config";
import fs from "fs";
import path from "path";
import {
    ClientProvider,
    ClientsModuleOptionsFactory,
    ClientsProviderAsyncOptions,
    Transport,
} from "@nestjs/microservices";
import { getClientGrpcConfig } from "./constant";
import { Inject, Injectable } from "@nestjs/common";

const getGrpclientProvider = (module: string) => `${module}_grpc-client`;
export const InjectGrpcClient = (module: string) =>
    Inject(getGrpclientProvider(module));

export const GrpcClientFactory = (
    module: string,
): ClientsProviderAsyncOptions => {
    @Injectable()
    class GrpcClientConfigService implements ClientsModuleOptionsFactory {
        constructor(
            private readonly configService: ConfigService<Configuration>,
        ) {}
        createClientOptions(): ClientProvider {
            const rgpcConfig = getClientGrpcConfig(module);
            const config: ClientProvider = {
                transport: Transport.GRPC,
                options: {
                    package: rgpcConfig.packages,
                    protoPath: rgpcConfig.paths,
                    url: this.configService.get("microservice", {
                        infer: true,
                    }).gRPC.client[module]?.url,
                },
            };
            console.log(config);
            return config;
        }
    }
    return {
        name: getGrpclientProvider(module),
        useClass: GrpcClientConfigService,
    };
};

const rgpcClientModuleDirectory = path.join(__dirname, "../proto/client");

const RGPC_CLIENT_MODULE_NAME = fs
    .readdirSync(rgpcClientModuleDirectory, { withFileTypes: true })
    .filter((file) => {
        return file.isDirectory();
    })
    .map((file) => file.name);

export const RgpcClientModules = RGPC_CLIENT_MODULE_NAME.map((module) =>
    GrpcClientFactory(module),
);
