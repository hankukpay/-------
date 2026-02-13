import { SEYEServerException } from '../common/global-exception.filter';
import { HttpStatus } from '@nestjs/common';

export class ErrDrPaletteBadRequest extends SEYEServerException {
  readonly name = 'ErrDrPaletteBadRequest';

  constructor(messageForDebug: string) {
    super({
      message: `[Dr Palette] 요청 중 오류가 발생 했습니다. 잠시 후 다시 시도해 주세요.`,
      status: HttpStatus.BAD_REQUEST,
      messageForDebug: messageForDebug,
    });
  }
}

export class ErrDrPaletteInternalServer extends SEYEServerException {
  readonly name = 'ErrDrPaletteInternalServer';

  constructor(messageForDebug: string) {
    super({
      message: `[Dr Palette] 오류가 발생 했습니다. 잠시 후 다시 시도해 주세요.`,
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      messageForDebug: messageForDebug,
    });
  }
}
