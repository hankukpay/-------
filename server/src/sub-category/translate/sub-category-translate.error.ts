import { SEYEServerException } from '../../common/global-exception.filter';
import { HttpStatus } from '@nestjs/common';

export class ErrSubCategoryTranslateCreate extends SEYEServerException {
  readonly name = 'ErrSubCategoryTranslateCreate';

  constructor(debug?: string) {
    super({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'sub category translate create error!',
      messageForDebug: debug,
    });
  }
}

export class ErrSubCategoryTranslateUpdate extends SEYEServerException {
  readonly name = 'ErrSubCategoryTranslateUpdate';

  constructor(debug?: string) {
    super({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'sub category translate update error!',
      messageForDebug: debug,
    });
  }
}

export class ErrSubCategoryTranslateDelete extends SEYEServerException {
  readonly name = 'ErrSubCategoryTranslateDelete';

  constructor(debug?: string) {
    super({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'sub category translate delete error!',
      messageForDebug: debug,
    });
  }
}
