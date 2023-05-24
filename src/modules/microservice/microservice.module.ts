import { RabbitMQModule } from "@golevelup/nestjs-rabbitmq";
import { Module } from "@nestjs/common";
import { MainService } from "./main.service";
import { RabbitMQConfigService } from "./rabbitmq/rabbitmq-config.service";

@Module({
    imports: [
        RabbitMQModule.forRootAsync(RabbitMQModule, {
            useClass: RabbitMQConfigService,
        }),
    ],
    providers: [],
    controllers: [MainService],
})
export class MicroserviceModule {}
