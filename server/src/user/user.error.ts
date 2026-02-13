import { SEYEServerException } from '../common/global-exception.filter';
import { HttpStatus } from '@nestjs/common';

export class ErrUserNotFound extends SEYEServerException {
  readonly name = 'ErrUserNotFound';

  constructor(messageForDebug: string) {
    super({
      message: `user 를 찾을 수 없습니다.`,
      status: HttpStatus.NOT_FOUND,
      messageForDebug: messageForDebug,
    });
  }
}

export class ErrUserCreated extends SEYEServerException {
  readonly name = 'ErrUserCreated';

  constructor(messageForDebug: string) {
    super({
      message: `user 생성에 실패하였습니다.`,
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      messageForDebug: messageForDebug,
    });
  }
}
