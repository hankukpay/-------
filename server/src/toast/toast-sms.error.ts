import { HttpStatus } from '@nestjs/common';
import { SEYEServerException } from '../common/global-exception.filter';

export class ErrToastSmsBadRequest extends SEYEServerException {
  readonly name = 'ErrToastSmsBadRequest';

  constructor(messageForDebug: string) {
    super({
      message: `문자 발송 중 오류가 발생 했습니다. 잠시 후 다시 시도해 주세요.`,
      status: HttpStatus.BAD_REQUEST,
      messageForDebug: messageForDebug,
    });
  }
}

export class ErrToastSmsInternalServer extends SEYEServerException {
  readonly name = 'ErrToastSmsInternalServer';

  constructor(messageForDebug: string) {
    super({
      message: `문자 발송 중 오류가 발생 했습니다. 잠시 후 다시 시도해 주세요.`,
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      messageForDebug: messageForDebug,
    });
  }
}
