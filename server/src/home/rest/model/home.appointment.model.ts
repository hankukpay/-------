import { ApiProperty } from '@nestjs/swagger';
import { ProductModel } from './home.products.model';
import { ProductDomain } from '../../../product/product/domain/product.domain';
import { DrPalettePlanDomain } from '../../../appointment/domains/appointment.domain';

export class HomeAppointmentIdModel {
  @ApiProperty({ type: String, description: '예약 ID' })
  appointmentId: string;

  constructor(appointmentId: string) {
    this.appointmentId = appointmentId;
  }

  static from(appointmentId: string): HomeAppointmentIdModel {
    return new HomeAppointmentIdModel(appointmentId);
  }
}

export class HomeAppointmentContentModel {
  @ApiProperty({ type: String, description: '예약 ID' })
  appointmentId: string;

  @ApiProperty({ type: String, description: '스케줄 ID' })
  scheduleId: string;

  @ApiProperty({ type: String, description: '이름' })
  name: string;

  @ApiProperty({ type: String, description: '지역 코드' })
  countryCode: string;

  @ApiProperty({ type: String, description: 'MOBILE' })
  mobile: string;

  @ApiProperty({ type: String, description: 'email' })
  email: string;

  @ApiProperty({ type: String, description: 'DATE yyyy-mm-dd' })
  date: string;

  @ApiProperty({ type: String, description: 'TIME' })
  time: string;

  @ApiProperty({ type: String, description: '요청 사항' })
  requestDetails?: string;

  @ApiProperty({ type: String, description: '추천코드' })
  referralCode?: string;

  @ApiProperty({ type: String, description: 'sourceURL' })
  sourceURL?: string;

  @ApiProperty({ type: String, description: 'userAgent' })
  userAgent?: string;

  @ApiProperty({ type: String, description: 'referer' })
  referer?: string;

  @ApiProperty({ type: String, description: 'ip' })
  ip?: string;

  @ApiProperty({ type: String, description: 'host' })
  host?: string;

  @ApiProperty({ type: () => ProductModel, description: 'products', isArray: true })
  products: ProductModel[];

  constructor(
    appointmentId: string,
    scheduleId: string,
    name: string,
    countryCode: string,
    mobile: string,
    email: string,
    date: string,
    time: string,
    requestDetails: string | undefined,
    referralCode: string | undefined,
    sourceURL: string | undefined,
    userAgent: string | undefined,
    referer: string | undefined,
    ip: string | undefined,
    host: string | undefined,
    products: ProductModel[],
  ) {
    this.appointmentId = appointmentId;
    this.scheduleId = scheduleId;
    this.name = name;
    this.countryCode = countryCode;
    this.mobile = mobile;
    this.email = email;
    this.date = date;
    this.time = time;
    this.requestDetails = requestDetails;
    this.referralCode = referralCode;
    this.sourceURL = sourceURL;
    this.userAgent = userAgent;
    this.referer = referer;
    this.ip = ip;
    this.host = host;
    this.products = products;
  }

  static from(domain: DrPalettePlanDomain, products: ProductDomain[]): HomeAppointmentContentModel {
    return new HomeAppointmentContentModel(
      domain.id,
      domain.scheduleId,
      domain.meta.appointeeName,
      domain.meta.appointeeCountryCode,
      domain.meta.appointeeMobile,
      domain.meta.appointeeEmail,
      domain.date.toString(),
      domain.time.toString(),
      domain.meta.requestDetails,
      domain.meta.referralCode,
      domain.meta.sourceURL,
      domain.meta.userAgent,
      domain.meta.referer,
      domain.meta.ip,
      domain.meta.host,
      products.map(ProductModel.from),
    );
  }
}
