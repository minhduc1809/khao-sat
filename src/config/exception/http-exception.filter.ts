import {
    TRANSFORM_ERROR_MESSAGE_PROVIDER,
    TransformErrorMessage,
} from "@common/provider/transform-error-message.provider";
import { Configuration, Environment } from "@config/configuration";
import { LoggingService } from "@module/logging";
import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
    Inject,
    Injectable,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Request, Response } from "express";

@Catch()
@Injectable()
export class HttpExceptionFilter implements ExceptionFilter {
    private environment: Environment;

    constructor(
        configService: ConfigService<Configuration>,
        @Inject(TRANSFORM_ERROR_MESSAGE_PROVIDER)
        private readonly transform: TransformErrorMessage,
        private readonly loggingService: LoggingService,
    ) {
        this.environment = configService.get("server.env", { infer: true });
    }

    catch(exception: any, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();
        const errResponse = this.transform.createError(exception);
        const statusCode = errResponse.getStatus();

        this.loggingService.logHttpException({
            request,
            statusCode,
            errorCode: errResponse.getCode(),
            errorMessage: errResponse.message,
            exception,
        });

        if (this.environment !== Environment.PRODUCTION) {
            errResponse.detail = {
                exception,
                stack: exception.stack,
                message: exception.message ? exception.message : undefined,
            };
        }
        response.status(statusCode).json(errResponse);
    }
}
