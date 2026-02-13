import { SEYEServerException } from '../../common/global-exception.filter';
import { HttpStatus } from '@nestjs/common';

export class ErrEventNotFound extends SEYEServerException {
  readonly name = 'ErrEventNotFound';

  constructor(debug?: string) {
    super({
      status: HttpStatus.NOT_FOUND,
      message: 'event not found!',
      messageForDebug: debug,
    });
  }
}

export class ErrEventCreate extends SEYEServerException {
  readonly name = 'ErrEventCreate';

  constructor(debug?: string) {
    super({
      status: HttpStatus.NOT_FOUND,
      message: 'event create error!',
      messageForDebug: debug,
    });
  }
}

export class ErrEventUpdate extends SEYEServerException {
  readonly name = 'ErrEventUpdate';

  constructor(debug?: string) {
    super({
      status: HttpStatus.NOT_FOUND,
      message: 'event update error!',
      messageForDebug: debug,
    });
  }
}

export class ErrEventDelete extends SEYEServerException {
  readonly name = 'ErrEventDelete';

  constructor(debug?: string) {
    super({
      status: HttpStatus.NOT_FOUND,
      message: 'event delete error!',
      messageForDebug: debug,
    });
  }
}
