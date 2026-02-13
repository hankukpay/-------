import { SEYEServerException } from '../../common/global-exception.filter';
import { HttpStatus } from '@nestjs/common';

export class ErrProductTranslateNotFound extends SEYEServerException {
  readonly name = 'ErrProductTranslateNotFound';

  constructor(debug?: string) {
    super({
      status: HttpStatus.NOT_FOUND,
      message: 'product not found!',
      messageForDebug: debug,
    });
  }
}

export class ErrProductTranslateCreate extends SEYEServerException {
  readonly name = 'ErrProductTranslateCreate';

  constructor(debug?: string) {
    super({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'product create error!',
      messageForDebug: debug,
    });
  }
}

export class ErrProductTranslateUpsert extends SEYEServerException {
  readonly name = 'ErrProductTranslateUpsert';

  constructor(debug?: string) {
    super({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'product upsert error!',
      messageForDebug: debug,
    });
  }
}

export class ErrProductTranslateDelete extends SEYEServerException {
  readonly name = 'ErrProductTranslateDelete';

  constructor(debug?: string) {
    super({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'product delete error!',
      messageForDebug: debug,
    });
  }
}
