import { RabbitMQModule } from "@golevelup/nestjs-rabbitmq";
import { Module } from "@nestjs/common";
import { RabbitMQConfigService } from "./rabbitmq/rabbitmq-config.service";

@Module({
    imports: [
        RabbitMQModule.forRootAsync(RabbitMQModule, {
            useClass: RabbitMQConfigService,
        }),
    ],
})
export class MicroserviceModule {}
