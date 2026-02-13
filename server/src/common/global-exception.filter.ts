import { ArgumentsHost, BadRequestException, Catch, ExceptionFilter, HttpException, HttpStatus, LoggerService } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

interface error {
  statusCode: number;
  message: string[];
  error: string;
}

export abstract class SEYEServerException extends HttpException {
  abstract readonly name: string;
  readonly messageForDebug?: string;

  protected constructor(args: { status: number; message: string; messageForDebug?: string }) {
    super({ message: args.message, messageForDebug: args.messageForDebug }, args.status);
    this.messageForDebug = args.messageForDebug;
  }
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(
    private readonly httpAdapterHost: HttpAdapterHost,
    private readonly logger: LoggerService,
  ) {}

  catch(exception: any, host: ArgumentsHost) {
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();

    const httpStatus = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const exceptionName = exception instanceof SEYEServerException ? exception.name : undefined;
    const messageForDebug = exception instanceof SEYEServerException ? exception.messageForDebug : undefined;

    if (exception instanceof BadRequestException) {
      const responseMessage = (exception.getResponse() as error).message;
      if (Array.isArray(responseMessage)) {
        exception.message = responseMessage.join(' , ');
      }
    }

    if (exception instanceof SEYEServerException) {
      this.logger.error(exception.name, exception.message, exception.stack);
    } else {
      this.logger.error(exception);
    }

    const responseBody = {
      statusCode: httpStatus,
      message: exception.message,
      name: exceptionName,
      debug: messageForDebug,
    };

    httpAdapter.reply(ctx.getResponse(), responseBody, httpStatus);
  }
}
