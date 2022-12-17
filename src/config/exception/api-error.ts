import { ErrorCode } from "@constant/error-code";
import { HttpStatus } from "@nestjs/common";

export class ApiError extends Error {
  message: string;
  constructor(
    private readonly code: ErrorCode,
    private readonly status: HttpStatus,
  ) {
    super();
    Error.captureStackTrace(this);
  }

  getCode() {
    return this.code;
  }

  getStatus() {
    return this.status;
  }

  static badRequest(code: ErrorCode) {
    return new ApiError(code, HttpStatus.BAD_GATEWAY);
  }

  static unauthorized(code: ErrorCode) {
    return new ApiError(code, HttpStatus.UNAUTHORIZED);
  }

  static forbidden(code: ErrorCode) {
    return new ApiError(code, HttpStatus.FORBIDDEN);
  }

  static notFound(code: ErrorCode) {
    return new ApiError(code, HttpStatus.NOT_FOUND);
  }

  static methodNotAllowed(code: ErrorCode) {
    return new ApiError(code, HttpStatus.METHOD_NOT_ALLOWED);
  }

  static conflict(code: ErrorCode) {
    return new ApiError(code, HttpStatus.CONFLICT);
  }

  static unsupportedMediaType(code: ErrorCode) {
    return new ApiError(code, HttpStatus.UNSUPPORTED_MEDIA_TYPE);
  }
}
