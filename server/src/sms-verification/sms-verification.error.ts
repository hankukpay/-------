import { SEYEServerException } from '../common/global-exception.filter';
import { HttpStatus } from '@nestjs/common';

export class ErrSMSVerificationNotFound extends SEYEServerException {
  readonly name = 'ErrSMSVerificationNotFound';

  constructor(messageForDebug: string) {
    super({
      message: `id를 찾을 수 없습니다.`,
      status: HttpStatus.NOT_FOUND,
      messageForDebug: messageForDebug,
    });
  }
}

export class ErrSMSVerificationInvalidId extends SEYEServerException {
  readonly name = 'ErrSMSVerificationInvalidId';

  constructor(messageForDebug: string) {
    super({
      message: `유효한 인증 ID 가 아닙니다.`,
      status: HttpStatus.BAD_REQUEST,
      messageForDebug: messageForDebug,
    });
  }
}

export class ErrSMSAlreadyVerified extends SEYEServerException {
  readonly name = 'ErrSMSAlreadyVerified';

  constructor(messageForDebug: string) {
    super({
      message: `이미 인증된 코드입니다.`,
      status: HttpStatus.BAD_REQUEST,
      messageForDebug: messageForDebug,
    });
  }
}

export class ErrSMSVerificationExpired extends SEYEServerException {
  readonly name = 'ErrSMSVerificationExpired';

  constructor(messageForDebug: string) {
    super({
      message: `유효한 인증 시간을 초과하였습니다.`,
      status: HttpStatus.BAD_REQUEST,
      messageForDebug: messageForDebug,
    });
  }
}

export class ErrSMSVerificationUpdate extends SEYEServerException {
  readonly name = 'ErrSMSVerificationUpdate';

  constructor(messageForDebug: string) {
    super({
      message: `update fail!`,
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      messageForDebug: messageForDebug,
    });
  }
}

export class ErrSMSVerificationCreate extends SEYEServerException {
  readonly name = 'ErrSMSVerificationCreate';

  constructor(messageForDebug: string) {
    super({
      message: `create fail!`,
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      messageForDebug: messageForDebug,
    });
  }
}

export class ErrSMSVerificationReturning extends SEYEServerException {
  readonly name = 'ErrSMSVerificationReturning';

  constructor(messageForDebug: string) {
    super({
      message: `returning fail!`,
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      messageForDebug: messageForDebug,
    });
  }
}
