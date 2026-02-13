import { SEYEServerException } from '../common/global-exception.filter';
import { HttpStatus } from '@nestjs/common';

export class ErrSlackBadRequest extends SEYEServerException {
  readonly name = 'ErrSlackBadRequest';

  constructor(messageForDebug: string) {
    super({
      message: `SLACK 발송 중 오류가 발생 했습니다. 잠시 후 다시 시도해 주세요.`,
      status: HttpStatus.BAD_REQUEST,
      messageForDebug: messageForDebug,
    });
  }
}
