import { Configuration } from "@config/configuration";
import { ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { MicroserviceOptions, Transport } from "@nestjs/microservices";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { json, urlencoded } from "body-parser";
import { AsyncApiDocumentBuilder, AsyncApiModule } from "nestjs-asyncapi";
import { I18nMiddleware } from "nestjs-i18n";
import "reflect-metadata";
import { AppModule } from "./app.module";

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    const configService = app.get(ConfigService<Configuration>);
    app.use(I18nMiddleware);

    const {
        port,
        documentPath,
        microserviceDocumentPath,
        address: serverAddress,
        microservicePort,
    } = configService.get("server", {
        infer: true,
    });

    const swaggerConfig = new DocumentBuilder()
        .addServer(serverAddress, "Server")
        .addServer(`http://localhost:${port}`, "Local")
        .addBearerAuth()
        .setVersion("0.0.1")
        .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup(documentPath, app, document, {
        swaggerOptions: {
            displayRequestDuration: true,
            filter: true,
            operationsSorter: (a: any, b: any) => {
                const order: { [field: string]: string } = {
                    get: "0",
                    post: "1",
                    put: "2",
                    delete: "3",
                };
                const [pathA, methodA]: [string, string] = [
                    a._root.entries[0][1],
                    a._root.entries[1][1],
                ];

                const [pathB, methodB]: [string, string] = [
                    b._root.entries[0][1],
                    b._root.entries[1][1],
                ];
                return (
                    `${pathA}/`.localeCompare(`${pathB}/`) ||
                    order[methodA].localeCompare(order[methodB])
                );
            },
            plugins: [
                () => {
                    return {
                        fn: {
                            opsFilter: (taggedOps: any, phrase: string) => {
                                return taggedOps.filter(
                                    (_: unknown, tag: string) => {
                                        return tag
                                            .toLowerCase()
                                            .includes(phrase.toLowerCase());
                                    },
                                );
                            },
                        },
                    };
                },
            ],
        },
    });
    const asyncApiOptions = new AsyncApiDocumentBuilder()
        .setVersion("0.0.1")
        .setDefaultContentType("application/json")
        .addServer("Local", {
            url: `ws://localhost:${microservicePort}`,
            protocol: "socket.io",
        })
        .build();

    const asyncapiDocument = AsyncApiModule.createDocument(
        app,
        asyncApiOptions,
    );
    await AsyncApiModule.setup(microserviceDocumentPath, app, asyncapiDocument);

    app.enableCors();
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
        }),
    );

    app.use(json({ limit: "50mb" }));
    app.use(urlencoded({ limit: "50mb", extended: true }));

    app.connectMicroservice<MicroserviceOptions>({
        transport: Transport.TCP,
        options: {
            port: microservicePort,
        },
    });
    await app.startAllMicroservices();
    await app.listen(port);
}
bootstrap();
