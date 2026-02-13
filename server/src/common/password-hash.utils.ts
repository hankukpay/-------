import * as crypto from 'crypto';

export class PasswordHashUtils {
  static hashSha256(plain: string): string {
    return crypto.createHash('sha256').update(plain).digest('base64');
  }

  static compareSha256(plain: string, target: string): boolean {
    return this.hashSha256(plain) === target;
  }
}
