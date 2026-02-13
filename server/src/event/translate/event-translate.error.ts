import { SEYEServerException } from '../../common/global-exception.filter';
import { HttpStatus } from '@nestjs/common';

export class ErrEventTranslateCreate extends SEYEServerException {
  readonly name = 'ErrEventTranslateCreate';

  constructor(debug?: string) {
    super({
      status: HttpStatus.NOT_FOUND,
      message: 'event translate create error!',
      messageForDebug: debug,
    });
  }
}

export class ErrEventTranslateUpdate extends SEYEServerException {
  readonly name = 'ErrEventTranslateUpdate';

  constructor(debug?: string) {
    super({
      status: HttpStatus.NOT_FOUND,
      message: 'event translate update error!',
      messageForDebug: debug,
    });
  }
}

export class ErrEventTranslateDelete extends SEYEServerException {
  readonly name = 'ErrEventTranslateDelete';

  constructor(debug?: string) {
    super({
      status: HttpStatus.NOT_FOUND,
      message: 'event translate delete error!',
      messageForDebug: debug,
    });
  }
}
