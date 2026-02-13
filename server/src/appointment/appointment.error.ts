import { SEYEServerException } from '../common/global-exception.filter';
import { HttpStatus } from '@nestjs/common';

export class ErrAppointmentCreate extends SEYEServerException {
  readonly name = 'ErrAppointmentCreate';

  constructor(debug?: string) {
    super({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'appointment create error!',
      messageForDebug: debug,
    });
  }
}

export class ErrAppointmentUpdate extends SEYEServerException {
  readonly name = 'ErrAppointmentUpdate';

  constructor(debug?: string) {
    super({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'appointment update error!',
      messageForDebug: debug,
    });
  }
}
