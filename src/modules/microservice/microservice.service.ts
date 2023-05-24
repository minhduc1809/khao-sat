import { Injectable } from "@nestjs/common";

@Injectable()
export class MicroserviceService {
    helloWorld() {
        return { message: "Hello World!" };
    }
}
