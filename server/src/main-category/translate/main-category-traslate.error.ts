import { SEYEServerException } from '../../common/global-exception.filter';
import { HttpStatus } from '@nestjs/common';

export class ErrMainCategoryTranslateCreate extends SEYEServerException {
  readonly name = 'ErrMainCategoryTranslateCreate';

  constructor(debug?: string) {
    super({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'main category translate create error!',
      messageForDebug: debug,
    });
  }
}

export class ErrMainCategoryTranslateDelete extends SEYEServerException {
  readonly name = 'ErrMainCategoryTranslateDelete';

  constructor(debug?: string) {
    super({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'main category translate delete error!',
      messageForDebug: debug,
    });
  }
}
