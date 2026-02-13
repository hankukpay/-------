import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString } from 'class-validator';

export class UserSignInParam {
  @ApiProperty({ type: String, description: 'email' })
  @IsString()
  username: string;

  @ApiProperty({ type: String, description: 'password' })
  @IsString()
  password: string;

  constructor(username: string, password: string) {
    this.username = username;
    this.password = password;
  }
}

export class UserSignUpParam {
  @ApiProperty({ type: String, description: 'email' })
  @IsString()
  email: string;

  @ApiProperty({ type: String, description: 'password' })
  @IsString()
  password: string;

  @ApiProperty({ type: String, description: '이름' })
  @IsString()
  name: string;

  @ApiProperty({ type: String, description: 'role', isArray: true })
  @IsArray()
  role: string[];

  constructor(email: string, password: string, name: string, role: string[]) {
    this.email = email;
    this.password = password;
    this.name = name;
    this.role = role;
  }
}

export class HomepageUserSignInParam {
  @ApiProperty({ type: String, description: 'language code', example: '82' })
  @IsString()
  countryCode: string;

  @ApiProperty({ type: String, description: 'mobile no', example: '01011112222' })
  @IsString()
  mobile: string;

  @ApiProperty({ type: String, description: 'ID' })
  @IsString()
  id: string;

  @ApiProperty({ type: String, description: 'CODE' })
  @IsString()
  code: string;

  constructor(countryCode: string, mobile: string, id: string, code: string) {
    this.countryCode = countryCode;
    this.mobile = mobile;
    this.id = id;
    this.code = code;
  }
}
