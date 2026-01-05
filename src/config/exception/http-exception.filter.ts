import {
    TRANSFORM_ERROR_MESSAGE_PROVIDER,
    TransformErrorMessage,
} from "@common/provider/transform-error-message.provider";
import { Configuration, Environment } from "@config/configuration";
import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
    Inject,
    Injectable,
    Logger,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Request, Response } from "express";
import moment from "moment";
import { PinoLogger } from "nestjs-pino";

@Catch()
@Injectable()
export class HttpExceptionFilter implements ExceptionFilter {
    private environment: Environment;
    private logger = new Logger(HttpExceptionFilter.name);

    constructor(
        configService: ConfigService<Configuration>,
        @Inject(TRANSFORM_ERROR_MESSAGE_PROVIDER)
        private readonly transform: TransformErrorMessage,
        private readonly pinoLogger: PinoLogger,
    ) {
        this.environment = configService.get("server.env", { infer: true });
    }

    catch(exception: any, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const errResponse = this.transform.createError(exception);

        const request = ctx.getRequest<Request>();
        console.error(
            `\n${moment().format("DD/MM/YYYY HH:mm:ss")}`,
            request.method,
            request.originalUrl,
            { ...errResponse },
        );
        console.error(exception);
        const errorLog = {
            timestamp: moment().format("DD/MM/YYYY HH:mm:ss"),
            method: request.method,
            url: request.originalUrl,
            path: request.path,
            ip: request.ip,
            statusCode: errResponse.getStatus(),
            error: {
                code: errResponse.getCode(),
                message: errResponse.message,
            },
            requestId: request.headers["x-request-id"],
            exception: exception.message,
        };

        // Log theo level dựa trên HTTP status code theo best practices
        const statusCode = errResponse.getStatus();

        if (statusCode >= 500) {
            // 5xx: Server errors - ERROR level với stack trace
            this.pinoLogger.error(
                {
                    ...errorLog,
                    stack: exception.stack,
                    level: "error",
                    errorType: "server_error",
                },
                `[${request.method}] ${request.originalUrl} - Server Error ${statusCode}`,
            );
        } else if (statusCode === 404) {
            // 404: Not Found - INFO level (không phải lỗi nghiêm trọng)
            this.pinoLogger.info(
                {
                    ...errorLog,
                    level: "info",
                    errorType: "not_found",
                },
                `[${request.method}] ${request.originalUrl} - Not Found ${statusCode}`,
            );
        } else if (statusCode === 401 || statusCode === 403) {
            // 401/403: Authentication/Authorization - WARN level
            this.pinoLogger.warn(
                {
                    ...errorLog,
                    level: "warn",
                    errorType:
                        statusCode === 401 ? "unauthorized" : "forbidden",
                },
                `[${request.method}] ${request.originalUrl} - Auth Error ${statusCode}`,
            );
        } else if (statusCode === 400 || statusCode === 422) {
            // 400/422: Bad Request/Validation - WARN level
            this.pinoLogger.warn(
                {
                    ...errorLog,
                    level: "warn",
                    errorType: "validation_error",
                },
                `[${request.method}] ${request.originalUrl} - Validation Error ${statusCode}`,
            );
        } else if (statusCode === 405) {
            // 405: Method Not Allowed - WARN level
            this.pinoLogger.warn(
                {
                    ...errorLog,
                    level: "warn",
                    errorType: "method_not_allowed",
                },
                `[${request.method}] ${request.originalUrl} - Method Not Allowed ${statusCode}`,
            );
        } else if (statusCode === 409) {
            // 409: Conflict - WARN level
            this.pinoLogger.warn(
                {
                    ...errorLog,
                    level: "warn",
                    errorType: "conflict",
                },
                `[${request.method}] ${request.originalUrl} - Conflict ${statusCode}`,
            );
        } else if (statusCode === 429) {
            // 429: Too Many Requests - WARN level
            this.pinoLogger.warn(
                {
                    ...errorLog,
                    level: "warn",
                    errorType: "rate_limit",
                },
                `[${request.method}] ${request.originalUrl} - Rate Limit ${statusCode}`,
            );
        } else if (statusCode >= 400) {
            // Other 4xx: Client errors - WARN level
            this.pinoLogger.warn(
                {
                    ...errorLog,
                    level: "warn",
                    errorType: "client_error",
                },
                `[${request.method}] ${request.originalUrl} - Client Error ${statusCode}`,
            );
        } else {
            // Other status codes - INFO level
            this.pinoLogger.info(
                {
                    ...errorLog,
                    level: "info",
                    errorType: "unknown",
                },
                `[${request.method}] ${request.originalUrl} - ${statusCode}`,
            );
        }

        if (this.environment !== Environment.PRODUCTION) {
            errResponse.detail = {
                exception,
                stack: exception.stack,
                message: exception.message ? exception.message : undefined,
            };
        }
        response.status(errResponse.getStatus()).json(errResponse);
    }
}
