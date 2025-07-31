import { Module } from "@nestjs/common";
import { OtelService } from "./otel.service";

@Module({
    providers: [OtelService],
})
export class OtelModule {}
