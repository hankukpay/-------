import { SEYEServerException } from '../../common/global-exception.filter';
import { HttpStatus } from '@nestjs/common';

export class ErrMainCategoryNotFound extends SEYEServerException {
  readonly name = 'ErrMainCategoryNotFound';

  constructor(debug?: string) {
    super({
      status: HttpStatus.NOT_FOUND,
      message: 'main category not found!',
      messageForDebug: debug,
    });
  }
}

export class ErrMainCategoryCreate extends SEYEServerException {
  readonly name = 'ErrMainCategoryCreate';

  constructor(debug?: string) {
    super({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'main category create error!',
      messageForDebug: debug,
    });
  }
}

export class ErrMainCategoryUpdate extends SEYEServerException {
  readonly name = 'ErrMainCategoryUpdate';

  constructor(debug?: string) {
    super({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'main category update error!',
      messageForDebug: debug,
    });
  }
}

export class ErrMainCategoryDelete extends SEYEServerException {
  readonly name = 'ErrMainCategoryDelete';

  constructor(debug?: string) {
    super({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'main category delete error!',
      messageForDebug: debug,
    });
  }
}
