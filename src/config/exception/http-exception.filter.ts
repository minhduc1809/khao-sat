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
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Request, Response } from "express";
import moment from "moment";

@Catch()
@Injectable()
export class HttpExceptionFilter implements ExceptionFilter {
    private environment: Environment;

    constructor(
        configService: ConfigService<Configuration>,
        @Inject(TRANSFORM_ERROR_MESSAGE_PROVIDER)
        private readonly transform: TransformErrorMessage,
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
