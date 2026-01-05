import { Controller, Get, Optional } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import {
    HealthCheck,
    HealthCheckService,
    HealthCheckResult,
    MongooseHealthIndicator,
    SequelizeHealthIndicator,
} from "@nestjs/terminus";
import { InjectRedisClient } from "@module/redis/redis-client.provider";
import Redis from "ioredis";

@ApiTags("Health")
@Controller("health")
export class HealthController {
    constructor(
        private health: HealthCheckService,
        private configService: ConfigService,
        @Optional() private db?: SequelizeHealthIndicator,
        @Optional() private mongoose?: MongooseHealthIndicator,
        @Optional() @InjectRedisClient() private redis?: Redis,
    ) {}

    @Get("live")
    @HealthCheck()
    @ApiOperation({
        summary: "Liveness probe",
        description:
            "Kiểm tra server có đang chạy hay không. Nếu fail, Kubernetes sẽ restart pod.",
    })
    @ApiResponse({
        status: 200,
        description: "Server đang hoạt động",
        schema: {
            example: {
                status: "ok",
                info: {},
                error: {},
                details: {},
            },
        },
    })
    @ApiResponse({
        status: 503,
        description: "Server không hoạt động",
    })
    checkLiveness(): Promise<HealthCheckResult> {
        return this.health.check([]);
    }

    @Get("ready")
    @HealthCheck()
    @ApiOperation({
        summary: "Readiness probe",
        description:
            "Kiểm tra server có sẵn sàng nhận traffic hay không. Nếu fail, Kubernetes sẽ ngừng gửi traffic đến pod.",
    })
    @ApiResponse({
        status: 200,
        description: "Server sẵn sàng nhận request",
        schema: {
            example: {
                status: "ok",
                info: {
                    database: {
                        status: "up",
                    },
                    mongodb: {
                        status: "up",
                    },
                    redis: {
                        status: "up",
                    },
                },
                error: {},
                details: {
                    database: {
                        status: "up",
                    },
                    mongodb: {
                        status: "up",
                    },
                    redis: {
                        status: "up",
                    },
                },
            },
        },
    })
    @ApiResponse({
        status: 503,
        description: "Server chưa sẵn sàng nhận request",
    })
    async checkReadiness(): Promise<HealthCheckResult> {
        const checks = [];

        const mongoUri = this.configService.get<string>("mongodb.uri");
        if (mongoUri && this.mongoose) {
            checks.push(() => this.mongoose.pingCheck("mongodb"));
        }

        const sqlHost = this.configService.get<string>("sql.host");
        if (sqlHost && this.db) {
            checks.push(() => this.db.pingCheck("database"));
        }

        const redisHost = this.configService.get<string>("redis.host");
        if (redisHost && this.redis) {
            checks.push(async () => {
                try {
                    await this.redis.ping();
                    return {
                        redis: {
                            status: "up",
                        },
                    };
                } catch (error) {
                    throw new Error(
                        `Redis health check failed: ${error.message}`,
                    );
                }
            });
        }

        if (checks.length === 0) {
            return { status: "ok", info: {}, error: {}, details: {} };
        }

        return this.health.check(checks);
    }
}
