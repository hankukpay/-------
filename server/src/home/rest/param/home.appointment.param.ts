import { LanguageTypeEnum, LanguageTypeOption } from '../../../schema';
import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsIn, IsNumberString, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { LocalDate, LocalDateTime, LocalTime } from '@js-joda/core';
import { PhoneNumberUtils } from '../../../common/phone-number.utils';

export class HomeAppointmentParam {
  @ApiProperty({ type: String, enum: LanguageTypeEnum.enumValues, description: 'language' })
  @IsString()
  @IsIn(LanguageTypeEnum.enumValues)
  languageType: LanguageTypeOption;

  @ApiProperty({ type: String, description: '병원 ID' })
  @IsString()
  hospitalId: string;

  @ApiProperty({ type: String, description: '스케쥴 ID' })
  @IsString()
  scheduleId: string;

  @IsOptional()
  @IsNumberString()
  @ApiProperty({
    description: '방문목적(진료, 영유아검진, 예방접종 등..)의 id',
    example: '448',
  })
  scheduleTagId?: string;

  @ApiProperty({
    type: [String],
    description: '세부 방문목적(진료 목적으로 방문했을 때의 증상 등)의 subtype string',
    example: ['비염'],
    default: [],
  })
  scheduleTagSubTypes: string[];

  @ApiProperty({ type: String, description: '예약 번호' })
  @IsString()
  scheduleName: string;

  /**
   * @deprecated
   */
  @IsOptional()
  @ApiProperty({ type: String, description: '예약 번호', deprecated: true, nullable: true })
  @IsString()
  appointmentId?: string;

  @ApiProperty({ type: String, description: '이름' })
  @IsString()
  name: string;

  @ApiProperty({ type: String, description: '지역 코드' })
  @IsString()
  countryCode: string;

  @ApiProperty({ type: String, description: 'MOBILE' })
  @IsString()
  mobile: string;

  @ApiProperty({ type: String, description: 'email' })
  @IsString()
  email: string;

  @IsOptional()
  @ApiProperty({ type: String, description: 'DATE yyyy-mm-dd' })
  @IsString()
  birthDate?: string;

  @ApiProperty({ type: String, description: 'DATE yyyy-mm-dd' })
  @IsString()
  date: string;

  @ApiProperty({ type: String, description: 'TIME' })
  @IsString()
  time: string;

  @ApiProperty({ type: () => Number, isArray: true, description: '상품 Id list' })
  @IsArray()
  @Type(() => Number)
  productIds: number[];

  @IsOptional()
  @ApiProperty({ type: String, description: '요청 사항' })
  requestDetails?: string;

  @IsOptional()
  @ApiProperty({ type: String, description: '추천코드' })
  referralCode?: string;

  @IsOptional()
  @ApiProperty({ type: String, description: 'sourceURL' })
  sourceURL?: string;

  @IsOptional()
  @ApiProperty({ type: String, description: 'userAgent' })
  userAgent?: string;

  @IsOptional()
  @ApiProperty({ type: String, description: 'referer' })
  referer?: string;

  @IsOptional()
  @ApiProperty({ type: String, description: 'ip' })
  ip?: string;

  @IsOptional()
  @ApiProperty({ type: String, description: 'ip' })
  host?: string;

  get patientId(): string {
    return `SeyePatient#${this.name}-${this.phoneNumber}`;
  }

  get phoneNumber(): string {
    return PhoneNumberUtils.convertMobilePattern(this.countryCode, this.mobile).e164;
  }

  get dateTime(): LocalDateTime {
    return LocalDateTime.of(LocalDate.parse(this.date), LocalTime.parse(this.time));
  }

  constructor(
    appointmentId: string | undefined,
    hospitalId: string,
    scheduleId: string,
    scheduleName: string,
    scheduleTagId: string | undefined,
    scheduleTagSubTypes: string[],
    languageType: LanguageTypeOption,
    name: string,
    countryCode: string,
    mobile: string,
    email: string,
    birthDate: string | undefined,
    date: string,
    time: string,
    productIds: number[],
    requestDetails: string | undefined,
    referralCode: string | undefined,
    sourceURL: string | undefined,
    userAgent: string | undefined,
    referer: string | undefined,
    ip: string | undefined,
    host: string | undefined,
  ) {
    this.appointmentId = appointmentId;
    this.hospitalId = hospitalId;
    this.scheduleId = scheduleId;
    this.scheduleTagId = scheduleTagId;
    this.scheduleTagSubTypes = scheduleTagSubTypes;
    this.scheduleName = scheduleName;
    this.languageType = languageType;
    this.name = name;
    this.countryCode = countryCode;
    this.mobile = mobile;
    this.email = email;
    this.birthDate = birthDate;
    this.date = date;
    this.time = time;
    this.productIds = productIds;
    this.requestDetails = requestDetails;
    this.referralCode = referralCode;
    this.sourceURL = sourceURL;
    this.userAgent = userAgent;
    this.referer = referer;
    this.ip = ip;
    this.host = host;
  }
}

export class HomeAppointmentUpdateParam {
  @ApiProperty({ type: String, enum: LanguageTypeEnum.enumValues, description: 'language' })
  @IsString()
  @IsIn(LanguageTypeEnum.enumValues)
  languageType: LanguageTypeOption;

  @ApiProperty({ type: String, description: '스케쥴 ID' })
  @IsString()
  scheduleId: string;

  @ApiProperty({ type: String, description: '이름' })
  @IsString()
  name: string;

  @ApiProperty({ type: String, description: '지역 코드' })
  @IsString()
  countryCode: string;

  @ApiProperty({ type: String, description: 'MOBILE' })
  @IsString()
  mobile: string;

  @ApiProperty({ type: String, description: 'email' })
  @IsString()
  email: string;

  @ApiProperty({ type: String, description: 'DATE yyyy-mm-dd' })
  @IsString()
  date: string;

  @ApiProperty({ type: String, description: 'TIME' })
  @IsString()
  time: string;

  @ApiProperty({ type: () => Number, isArray: true, description: '상품 Id list' })
  @IsArray()
  @Type(() => Number)
  productIds: number[];

  @IsOptional()
  @ApiProperty({ type: String, description: '요청 사항' })
  requestDetails?: string;

  @IsOptional()
  @ApiProperty({ type: String, description: '추천코드' })
  referralCode?: string;

  @IsOptional()
  @ApiProperty({ type: String, description: 'sourceURL' })
  sourceURL?: string;

  @IsOptional()
  @ApiProperty({ type: String, description: 'userAgent' })
  userAgent?: string;

  @IsOptional()
  @ApiProperty({ type: String, description: 'referer' })
  referer?: string;

  @IsOptional()
  @ApiProperty({ type: String, description: 'ip' })
  ip?: string;

  @IsOptional()
  @ApiProperty({ type: String, description: 'ip' })
  host?: string;

  get dateTime(): LocalDateTime {
    return LocalDateTime.of(LocalDate.parse(this.date), LocalTime.parse(this.time));
  }

  constructor(
    languageType: LanguageTypeOption,
    scheduleId: string,
    name: string,
    countryCode: string,
    mobile: string,
    email: string,
    date: string,
    time: string,
    productIds: number[],
    requestDetails: string | undefined,
    referralCode: string | undefined,
    sourceURL: string | undefined,
    userAgent: string | undefined,
    referer: string | undefined,
    ip: string | undefined,
    host: string | undefined,
  ) {
    this.languageType = languageType;
    this.scheduleId = scheduleId;
    this.name = name;
    this.countryCode = countryCode;
    this.mobile = mobile;
    this.email = email;
    this.date = date;
    this.time = time;
    this.productIds = productIds;
    this.requestDetails = requestDetails;
    this.referralCode = referralCode;
    this.sourceURL = sourceURL;
    this.userAgent = userAgent;
    this.referer = referer;
    this.ip = ip;
    this.host = host;
  }
}
