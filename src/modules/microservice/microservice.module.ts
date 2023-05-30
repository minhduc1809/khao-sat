import { RabbitMQModule } from "@golevelup/nestjs-rabbitmq";
import { Module } from "@nestjs/common";
import { MicroserviceController } from "./microservice.controller";
import { MicroserviceService } from "./microservice.service";
import { RabbitMQConfigService } from "./rabbitmq/rabbitmq-config.service";

@Module({
    imports: [
        RabbitMQModule.forRootAsync(RabbitMQModule, {
            useClass: RabbitMQConfigService,
        }),
    ],
    providers: [MicroserviceService],
    controllers: [MicroserviceController],
})
export class MicroserviceModule {}
