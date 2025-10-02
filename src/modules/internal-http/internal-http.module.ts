import { HttpModule } from "@nestjs/axios";
import { Global, Module } from "@nestjs/common";
import { InternalHttpService } from "./internal-http.service";

@Global()
@Module({
    imports: [HttpModule.register({ maxRedirects: 0 })],
    providers: [InternalHttpService],
    exports: [InternalHttpService],
})
export class InternalHttpModule {}
