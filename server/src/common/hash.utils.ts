import * as bcrypt from 'bcrypt';
import { SEYEServerException } from './global-exception.filter';
import { HttpStatus } from '@nestjs/common';
import * as E from 'fp-ts/Either';

export class HashUtils {
  private static saltRounds: number = 10;

  static async hashString(plainText: string): Promise<E.Either<ErrHashUtilProcess, string>> {
    try {
      const salt = await bcrypt.genSalt(this.saltRounds);
      return E.right(await bcrypt.hash(plainText, salt));
    } catch (e) {
      if (e instanceof Error) {
        return E.left(new ErrHashUtilProcess(e.message));
      }
      return E.left(new ErrHashUtilProcess('unknown error'));
    }
  }

  static async compareHash(plainText: string, hashedString: string): Promise<E.Either<ErrHashUtilProcess, boolean>> {
    try {
      return E.right(await bcrypt.compare(plainText, hashedString));
    } catch (e) {
      if (e instanceof Error) {
        return E.left(new ErrHashUtilProcess(e.message));
      }
      return E.left(new ErrHashUtilProcess('unknown error'));
    }
  }
}

export class ErrHashUtilProcess extends SEYEServerException {
  readonly name = 'ErrHashUtilProcess';

  constructor(messageForDebug: string) {
    super({
      message: `[HashUtils] 오류가 발생 했습니다. 잠시 후 다시 시도해 주세요.`,
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      messageForDebug: messageForDebug,
    });
  }
}
