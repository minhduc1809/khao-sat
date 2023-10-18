import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Configuration } from "src/config/configuration";
import { InjectMinioClient, MinioClient } from "./minio.provider";

@Injectable()
export class MinioService implements OnModuleInit {
    private readonly logger: Logger = new Logger(MinioService.name);
    constructor(
        private readonly configService: ConfigService<Configuration>,
        @InjectMinioClient()
        private readonly minioClient: MinioClient,
    ) {}
    async onModuleInit() {
        await this.initFileUploadBuckets();
    }

    getPublicBucket() {
        const { bucket } = this.configService.get("minio", {
            infer: true,
        });
        return `${bucket}-public`;
    }

    async initFileUploadBuckets() {
        const { region, bucket } = this.configService.get("minio", {
            infer: true,
        });

        const publicBucket = this.getPublicBucket();
        const buckets = [publicBucket, bucket];
        await Promise.all(
            buckets.map(async (b) => {
                try {
                    const exists = await this.minioClient.bucketExists(b);
                    if (exists) {
                        this.logger.warn(`Bucket "${b}" initialized`);
                    } else {
                        await this.minioClient.makeBucket(b, region);
                        this.logger.verbose(`Bucket "${b}" created`);
                    }
                } catch (err) {
                    this.logger.error(
                        `Error initializing bucket "${b}": ${err as string}`,
                    );
                }
            }),
        );
        this.minioClient.
        const publicPolicy = JSON.stringify({
            Version: "2012-10-17",
            Statement: [
                {
                    Action: ["s3:GetObject"],
                    Effect: "Allow",
                    Principal: {
                        AWS: ["*"],
                    },
                    Resource: [`arn:aws:s3:::${publicBucket}/*`],
                },
            ],
        });
    }
}
