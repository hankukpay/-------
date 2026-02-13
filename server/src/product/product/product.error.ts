import { SEYEServerException } from '../../common/global-exception.filter';
import { HttpStatus } from '@nestjs/common';

export class ErrProductNotFound extends SEYEServerException {
  readonly name = 'ErrProductNotFound';

  constructor(debug?: string) {
    super({
      status: HttpStatus.NOT_FOUND,
      message: 'product not found!',
      messageForDebug: debug,
    });
  }
}
