import { Module } from "@nestjs/common";
import { MinioClientProviders } from "./minio.provider";
import { MinioService } from "./minio.service";

@Module({
    providers: [MinioService, ...MinioClientProviders],
    exports: [...MinioClientProviders],
})
export class MinioModule {}
