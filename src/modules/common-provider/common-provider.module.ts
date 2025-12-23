import { TransformErrorMessageProvider } from "@common/provider/transform-error-message.provider";
import { Global, Module } from "@nestjs/common";
import { CommonProviderService } from "./common-provider.service";

@Global()
@Module({
    providers: [CommonProviderService, TransformErrorMessageProvider],
    exports: [CommonProviderService, TransformErrorMessageProvider],
})
export class CommonProviderModule {}
