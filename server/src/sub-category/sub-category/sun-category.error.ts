import { SEYEServerException } from '../../common/global-exception.filter';
import { HttpStatus } from '@nestjs/common';

export class ErrSubCategoryNotFound extends SEYEServerException {
  readonly name = 'ErrSubCategoryNotFound';

  constructor(debug?: string) {
    super({
      status: HttpStatus.NOT_FOUND,
      message: 'sub category not found!',
      messageForDebug: debug,
    });
  }
}

export class ErrSubCategoryCreate extends SEYEServerException {
  readonly name = 'ErrSubCategoryCreate';

  constructor(debug?: string) {
    super({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'sub category create error!',
      messageForDebug: debug,
    });
  }
}

export class ErrSubCategoryUpdate extends SEYEServerException {
  readonly name = 'ErrSubCategoryUpdate';

  constructor(debug?: string) {
    super({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'sub category update error!',
      messageForDebug: debug,
    });
  }
}

export class ErrSubCategoryDelete extends SEYEServerException {
  readonly name = 'ErrSubCategoryDelete';

  constructor(debug?: string) {
    super({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'sub category delete error!',
      messageForDebug: debug,
    });
  }
}
