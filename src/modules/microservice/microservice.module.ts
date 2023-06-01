import { RabbitMQModule } from "@golevelup/nestjs-rabbitmq";
import { Global, Module } from "@nestjs/common";
import { ClientsModule } from "@nestjs/microservices";
import { RgpcClientModules } from "./grpc/common/grpc-client-factory";
import { MicroserviceClientController } from "./microservice-client.controller";
import { MicroserviceController } from "./microservice.controller";
import { MicroserviceService } from "./microservice.service";
import { RabbitMQConfigService } from "./rabbitmq/rabbitmq-config.service";

@Global()
@Module({
    imports: [
        RabbitMQModule.forRootAsync(RabbitMQModule, {
            useClass: RabbitMQConfigService,
        }),
        ClientsModule.registerAsync([...RgpcClientModules]),
    ],
    providers: [MicroserviceService],
    controllers: [MicroserviceController, MicroserviceClientController],
    exports: [ClientsModule],
})
export class MicroserviceModule {}
