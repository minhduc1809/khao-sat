import {
    TRANSFORM_ERROR_MESSAGE_PROVIDER,
    TransformErrorMessage,
} from "@common/provider/transform-error-message.provider";
import { Configuration, Environment } from "@config/configuration";
import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
    HttpStatus,
    Inject,
    Injectable,
    Logger,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Request, Response } from "express";
import moment from "moment";
import { PinoLogger } from "nestjs-pino";

enum LogLevel {
    ERROR = "error",
    WARN = "warn",
    INFO = "info",
}

enum ErrorType {
    SERVER_ERROR = "server_error",
    NOT_FOUND = "not_found",
    UNAUTHORIZED = "unauthorized",
    FORBIDDEN = "forbidden",
    VALIDATION_ERROR = "validation_error",
    METHOD_NOT_ALLOWED = "method_not_allowed",
    CONFLICT = "conflict",
    RATE_LIMIT = "rate_limit",
    CLIENT_ERROR = "client_error",
    UNKNOWN = "unknown",
}

interface ErrorConfig {
    level: LogLevel;
    errorType: ErrorType;
    label: string;
}

const ERROR_CONFIG_MAP: Record<number, ErrorConfig> = {
    [HttpStatus.NOT_FOUND]: {
        level: LogLevel.INFO,
        errorType: ErrorType.NOT_FOUND,
        label: "Not Found",
    },
    [HttpStatus.UNAUTHORIZED]: {
        level: LogLevel.WARN,
        errorType: ErrorType.UNAUTHORIZED,
        label: "Auth Error",
    },
    [HttpStatus.FORBIDDEN]: {
        level: LogLevel.WARN,
        errorType: ErrorType.FORBIDDEN,
        label: "Auth Error",
    },
    [HttpStatus.BAD_REQUEST]: {
        level: LogLevel.WARN,
        errorType: ErrorType.VALIDATION_ERROR,
        label: "Validation Error",
    },
    [HttpStatus.UNPROCESSABLE_ENTITY]: {
        level: LogLevel.WARN,
        errorType: ErrorType.VALIDATION_ERROR,
        label: "Validation Error",
    },
    [HttpStatus.METHOD_NOT_ALLOWED]: {
        level: LogLevel.WARN,
        errorType: ErrorType.METHOD_NOT_ALLOWED,
        label: "Method Not Allowed",
    },
    [HttpStatus.CONFLICT]: {
        level: LogLevel.WARN,
        errorType: ErrorType.CONFLICT,
        label: "Conflict",
    },
    [HttpStatus.TOO_MANY_REQUESTS]: {
        level: LogLevel.WARN,
        errorType: ErrorType.RATE_LIMIT,
        label: "Rate Limit",
    },
};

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
        const request = ctx.getRequest<Request>();
        const errResponse = this.transform.createError(exception);
        const statusCode = errResponse.getStatus();

        const errorLog = this.buildErrorLog(request, errResponse, exception);
        this.logException(errorLog, exception, statusCode, request);

        if (this.environment !== Environment.PRODUCTION) {
            errResponse.detail = {
                exception,
                stack: exception.stack,
                message: exception.message ? exception.message : undefined,
            };
        }
        response.status(statusCode).json(errResponse);
    }

    private buildErrorLog(
        request: Request,
        errResponse: any,
        exception: any,
    ): Record<string, any> {
        return {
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
    }

    private buildLogMessage(
        request: Request,
        statusCode: number,
        label?: string,
    ): string {
        const suffix = label ? `${label} ${statusCode}` : `${statusCode}`;
        return `[${request.method}] ${request.originalUrl} - ${suffix}`;
    }

    private getErrorConfig(statusCode: number): ErrorConfig {
        if (statusCode >= 500) {
            return {
                level: LogLevel.ERROR,
                errorType: ErrorType.SERVER_ERROR,
                label: "Server Error",
            };
        }

        if (ERROR_CONFIG_MAP[statusCode]) {
            return ERROR_CONFIG_MAP[statusCode];
        }

        if (statusCode >= 400) {
            return {
                level: LogLevel.WARN,
                errorType: ErrorType.CLIENT_ERROR,
                label: "Client Error",
            };
        }

        return {
            level: LogLevel.INFO,
            errorType: ErrorType.UNKNOWN,
            label: undefined,
        };
    }

    private logException(
        errorLog: Record<string, any>,
        exception: any,
        statusCode: number,
        request: Request,
    ): void {
        const config = this.getErrorConfig(statusCode);
        const message = this.buildLogMessage(request, statusCode, config.label);

        const logData = {
            ...errorLog,
            level: config.level,
            errorType: config.errorType,
            ...(config.level === LogLevel.ERROR && { stack: exception.stack }),
        };

        const logMethod: Record<LogLevel, (obj: object, msg: string) => void> =
            {
                [LogLevel.ERROR]: (obj, msg) => this.pinoLogger.error(obj, msg),
                [LogLevel.WARN]: (obj, msg) => this.pinoLogger.warn(obj, msg),
                [LogLevel.INFO]: (obj, msg) => this.pinoLogger.info(obj, msg),
            };

        logMethod[config.level](logData, message);
    }
}
