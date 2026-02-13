import { ApiProperty } from '@nestjs/swagger';

export class DefaultResponseModel {
  @ApiProperty({ type: String })
  success: string;

  constructor(success: string) {
    this.success = success;
  }

  static success() {
    return new DefaultResponseModel('success');
  }
}

export class DefaultResponseDomain {
  constructor(public success: string) {}

  static success() {
    return new DefaultResponseDomain('success');
  }
}
