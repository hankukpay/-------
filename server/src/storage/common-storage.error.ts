import { SEYEServerException } from '../common/global-exception.filter';
import { HttpStatus } from '@nestjs/common';

export class ErrCommonStoragePutError extends SEYEServerException {
  readonly name = 'ErrCommonStoragePutError';

  constructor(debug?: string) {
    super({
      status: HttpStatus.NOT_FOUND,
      message: 'storage put error!',
      messageForDebug: debug,
    });
  }
}
