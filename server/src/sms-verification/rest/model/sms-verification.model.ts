import { ApiProperty } from '@nestjs/swagger';

export class SmsVerificationSendCodeModel {
  @ApiProperty({ type: String, description: 'ID' })
  id: string;

  constructor(id: string) {
    this.id = id;
  }

  static from(id: string) {
    return new SmsVerificationSendCodeModel(id);
  }
}

export class SmsVerificationCodeIsInvalidModel {
  @ApiProperty({ type: Boolean, description: '유효성' })
  isValid: boolean;

  constructor(isValid: boolean) {
    this.isValid = isValid;
  }

  static from(verificationCode: boolean) {
    return new SmsVerificationCodeIsInvalidModel(verificationCode);
  }
}
