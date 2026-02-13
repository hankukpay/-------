import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Strategy } from 'passport-custom';
import { AuthGuard, PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { SmsVerificationService } from '../../sms-verification/sms-verification.service';
import * as E from 'fp-ts/Either';

const SMS_VERIFICATION_GUARD = 'sms-verification';

@Injectable()
export class SmsVerificationGuard extends AuthGuard(SMS_VERIFICATION_GUARD) {}

@Injectable()
export class SmsVerificationStrategy extends PassportStrategy(Strategy, SMS_VERIFICATION_GUARD) {
  constructor(private readonly service: SmsVerificationService) {
    super();
  }

  async validate(request: Request): Promise<boolean> {
    const { id, code } = request.body;
    const verificationOrErr = await this.service.verificationCode(id, code);
    if (E.isLeft(verificationOrErr)) {
      throw new UnauthorizedException(verificationOrErr.left);
    }
    if (verificationOrErr.right) {
      return true;
    }
    throw new UnauthorizedException('verification code is invalid');
  }
}
