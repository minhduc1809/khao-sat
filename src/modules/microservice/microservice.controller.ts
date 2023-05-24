import { Controller } from "@nestjs/common";
import { GrpcMethod } from "@nestjs/microservices";
import { MicroserviceService } from "./microservice.service";

@Controller()
export class MicroserviceController {
    constructor(private readonly microserviceSerice: MicroserviceService) {}

    @GrpcMethod(MicroserviceService.name)
    helloWorld() {
        return { message: "Hello World!" };
    }
}
