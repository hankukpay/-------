import { Body, Controller, HttpStatus, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SmsVerificationService } from '../sms-verification.service';
import { SmsVerificationCodeConfirmParam, SmsVerificationSendCodeParam } from './param/sms-verification.param';
import { SmsVerificationCodeIsInvalidModel, SmsVerificationSendCodeModel } from './model/sms-verification.model';
import * as E from 'fp-ts/Either';

@ApiTags('sms-verification')
@Controller('sms-verification')
export class SmsVerificationController {
  constructor(private readonly smsVerificationService: SmsVerificationService) {}

  @ApiOperation({ summary: 'send verification code' })
  @ApiResponse({ status: HttpStatus.OK, type: SmsVerificationSendCodeModel })
  @Post('send-code')
  async sendCode(@Body() param: SmsVerificationSendCodeParam): Promise<SmsVerificationSendCodeModel> {
    const result = await this.smsVerificationService.sendCode(param);
    if (E.isLeft(result)) {
      throw result.left;
    }
    return SmsVerificationSendCodeModel.from(result.right);
  }

  @ApiOperation({ summary: 'verification code' })
  @ApiResponse({ status: HttpStatus.OK, type: SmsVerificationCodeIsInvalidModel })
  @Post('id/:id')
  async verificationCode(@Param('id') id: string, @Body() param: SmsVerificationCodeConfirmParam): Promise<SmsVerificationCodeIsInvalidModel> {
    const verification = await this.smsVerificationService.verificationCode(id, param.code);
    if (E.isLeft(verification)) {
      throw verification.left;
    }

    if (verification.right) {
      await this.smsVerificationService.updateStatus(id, 'VERIFIED');
    }
    return SmsVerificationCodeIsInvalidModel.from(verification.right);
  }
}
