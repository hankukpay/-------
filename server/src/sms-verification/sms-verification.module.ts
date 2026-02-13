import { Module } from '@nestjs/common';
import { SmsVerificationService } from './sms-verification.service';
import { SmsVerificationController } from './rest/sms-verification.controller';

@Module({
  imports: [],
  providers: [SmsVerificationService],
  exports: [SmsVerificationService],
  controllers: [SmsVerificationController],
})
export class SmsVerificationModule {}
