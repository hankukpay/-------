import { SEYEServerException } from '../common/global-exception.filter';
import { HttpStatus } from '@nestjs/common';

export class ErrTokenUpdate extends SEYEServerException {
  readonly name = 'ErrTokenUpdate';

  constructor(debug: string) {
    super({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: '토큰 생성에 갱신에 실패하였습니다.',
      messageForDebug: debug,
    });
  }
}

export class ErrTokenCreate extends SEYEServerException {
  readonly name = 'ErrTokenCreate';

  constructor(debug: string) {
    super({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: '토큰 생성에 실패하였습니다.',
      messageForDebug: debug,
    });
  }
}

export class ErrTokenNotFound extends SEYEServerException {
  readonly name = 'ErrTokenNotFound';

  constructor(debug: string) {
    super({
      status: HttpStatus.NOT_FOUND,
      message: '해당 토큰을 찾지 못하였습니다.',
      messageForDebug: debug,
    });
  }
}
