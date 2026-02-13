import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class SmsVerificationSendCodeParam {
  @ApiProperty({ type: String, description: 'language code', example: '82' })
  @IsString()
  countryCode: string;

  @ApiProperty({ type: String, description: 'mobile no', example: '01011112222' })
  @IsString()
  mobile: string;

  constructor(countryCode: string, mobile: string) {
    this.countryCode = countryCode;
    this.mobile = mobile;
  }
}

export class SmsVerificationCodeConfirmParam {
  @ApiProperty({ type: String, description: 'ID' })
  @IsString()
  code: string;

  constructor(code: string) {
    this.code = code;
  }
}
