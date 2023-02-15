import { ErrorCode } from "@config/exception/error-code";
import { HttpStatus } from "@nestjs/common";

export class ApiError extends Error {
    private args: string[];

    constructor(
        private readonly code: ErrorCode,
        private readonly status: HttpStatus,
        ...args: string[]
    ) {
        super();
        this.args = args;
        Error.captureStackTrace(this);
    }

    getCode() {
        return this.code;
    }

    getStatus() {
        return this.status;
    }

    getArgs() {
        return this.args;
    }

    static BadRequest(code: ErrorCode, ...args: string[]) {
        return new ApiError(code, HttpStatus.BAD_GATEWAY, ...args);
    }

    static Unauthorized(code: ErrorCode, ...args: string[]) {
        return new ApiError(code, HttpStatus.UNAUTHORIZED, ...args);
    }

    static Forbidden(code: ErrorCode, ...args: string[]) {
        return new ApiError(code, HttpStatus.FORBIDDEN, ...args);
    }

    static NotFound(code: ErrorCode, ...args: string[]) {
        return new ApiError(code, HttpStatus.NOT_FOUND, ...args);
    }

    static MethodNotAllowed(code: ErrorCode, ...args: string[]) {
        return new ApiError(code, HttpStatus.METHOD_NOT_ALLOWED, ...args);
    }

    static Conflict(code: ErrorCode, ...args: string[]) {
        return new ApiError(code, HttpStatus.CONFLICT, ...args);
    }

    static unsupportedMediaType(code: ErrorCode, ...args: string[]) {
        return new ApiError(code, HttpStatus.UNSUPPORTED_MEDIA_TYPE, ...args);
    }
}
