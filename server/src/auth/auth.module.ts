import { Module } from '@nestjs/common';
import { UserModule } from '../user/user.module';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './guard/jwt-auth.guard';
import { LocalStrategy } from './guard/local-auth.guard';
import { TokenModule } from '../token/token.module';
import { JwtRefreshStrategy } from './guard/jwt-refesh-auth.guard';
import { SmsVerificationStrategy } from './guard/sms-verification.guard';
import { SmsVerificationModule } from '../sms-verification/sms-verification.module';
import { HomeUserSignController } from './rest/home.user-sign.controller';

@Module({
  imports: [UserModule, PassportModule, TokenModule, SmsVerificationModule],
  providers: [LocalStrategy, JwtStrategy, JwtRefreshStrategy, SmsVerificationStrategy],
  controllers: [HomeUserSignController],
})
export class AuthModule {}
