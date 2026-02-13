import { HomeAppointmentParam } from '../../home/rest/param/home.appointment.param';
import { ProductDomain } from '../../product/product/domain/product.domain';
import { LanguageTypeOption, NewAppointmentEntity } from '../../schema';
import { PhoneNumberUtils } from '../../common/phone-number.utils';
import * as _ from 'lodash';
import { AppointmentMetaType } from '../../common/appointment.utils';
import {
  DrPaletteMakeAppointmentResponse,
  DrpalettePlanCancelInfoResponse,
  DrPalettePlanResponse,
  DrPaletteScheduleResponse,
  EDrpalettePlanStatus,
  EDrPaletteSlotMinute,
} from '../../dr-palette/response/dr-palette.response';
import { DateTimeFormatter, LocalDate, LocalDateTime, LocalTime } from '@js-joda/core';
import { DateTimeUtils, ZonedDateTimeEntity } from '../../common/date-time.utils';

export class AppointmentCreateDomain {
  constructor(
    public language: LanguageTypeOption,
    public hospitalId: string,
    public scheduleId: string,
    public scheduleName: string,
    public appointmentId: string,
    public name: string,
    public countryCode: string,
    public mobile: string,
    public email: string,
    public date: string,
    public time: string,
    public products: ProductDomain[],
    public requestDetails: string | undefined,
    public referralCode: string | undefined,
    public sourceURL: string | undefined,
    public userAgent: string | undefined,
    public referer: string | undefined,
    public ip: string | undefined,
    public emailRequestId: string | undefined,
    public host: string | undefined,
    public birthDate: string | undefined,
  ) {}

  static from(param: HomeAppointmentParam, products: ProductDomain[], appointmentId: string, emailRequestId?: string): AppointmentCreateDomain {
    return new AppointmentCreateDomain(
      param.languageType,
      param.hospitalId,
      param.scheduleId,
      param.scheduleName,
      appointmentId,
      param.name,
      param.countryCode,
      param.mobile,
      param.email,
      param.date,
      param.time,
      products,
      param.requestDetails,
      param.referralCode,
      param.sourceURL,
      param.userAgent,
      param.referer,
      param.ip,
      emailRequestId,
      param.host,
      param.birthDate,
    );
  }

  getNewEntity(): NewAppointmentEntity {
    return {
      language: this.language.toString(),
      hospitalId: this.hospitalId,
      scheduleId: this.scheduleId,
      scheduleName: this.scheduleName,
      appointmentId: this.appointmentId,
      name: this.name,
      countryCode: this.countryCode,
      mobile: this.mobile,
      email: this.email,
      date: this.date,
      time: this.time,
      products: this.products.map((product) => {
        return {
          code: product.code ?? 'undefined',
          amount: product.amount ?? 0,
          isEventActive: product.isEventActive,
        };
      }),
      requestDetails: this.requestDetails,
      referralCode: this.referralCode,
      sourceURL: this.sourceURL,
      userAgent: this.userAgent,
      referer: this.referer,
      ip: this.ip,
      emailRequestId: this.emailRequestId,
      host: this.host,
      birthDate: this.birthDate,
    };
  }
}

export class AppointmentCompleteSlackDomain {
  constructor(
    public language: string,
    public scheduleName: string,
    public name: string,
    public mobile: string,
    public email: string,
    public date: string,
    public time: string,
    public products: ProductDomain[],
    public requestDetails: string | undefined,
    public referralCode: string | undefined,
    public host: string | undefined,
  ) {}

  static from(param: HomeAppointmentParam, products: ProductDomain[]) {
    return new AppointmentCompleteSlackDomain(
      param.languageType.toString(),
      param.scheduleName,
      param.name,
      PhoneNumberUtils.convertMobilePattern(param.countryCode, param.mobile).e164,
      param.email,
      param.date,
      param.time,
      products,
      param.requestDetails,
      param.referralCode,
      param.host,
    );
  }

  getTitle() {
    const scheduleName = !_.isNil(this.host) && _.includes(this.host, 'family.') ? 'SeyeFamily' : this.scheduleName;
    return `[${scheduleName}/${this.language}] ${this.date} ${this.time} - ${this.name} / ${this.mobile} / ${this.email}`;
  }

  getBody() {
    const products = this.products
      .map((product) => {
        const ko = product.translations.find((translation) => translation.languageType === 'ko');
        return `  - ${product.code} - ${ko?.name ?? 'N/A'} - ${product.amount}원`;
      })
      .join('\n');
    const total = this.products.reduce((acc, product) => acc + (product.amount ?? 0), 0);
    const scheduleName = !_.isNil(this.host) && _.includes(this.host, 'family.') ? '<Family>' : undefined;
    const requestDetails = [scheduleName, this.requestDetails ?? 'N/A'];
    const requestDetailTexts = _.filter(requestDetails, (e) => !_.isNil(e)).join(' ');
    return `* 요청: ${requestDetailTexts ?? 'N/A'}\n* 추천코드: ${this.referralCode ?? 'N/A'}\n* 총합: ${total}원\n* 선택\n${products}`;
  }
}

export class PaletteAppointmentDomain {
  constructor(
    public appointmentId: string,
    public hospitalId: string,
    public status: 'BOOKED' | 'ARRIVED' | 'CANCELLED',
    public appointmentDate: string, // YYYY-MM-D,
    public appointmentTime: string, // HH:m,
    public meta: AppointmentMetaType,
  ) {}

  static from(response: DrPaletteMakeAppointmentResponse): PaletteAppointmentDomain {
    if (!response.meta) {
      throw new Error('meta is required');
    }
    return new PaletteAppointmentDomain(
      response.appointmentId,
      response.hospitalId,
      response.status,
      response.appointmentDate,
      response.appointmentTime,
      AppointmentMetaType.fromMeta(response.meta),
    );
  }
}

class DrPaletteCancelInfoDomain {
  constructor(
    readonly isNoShow: boolean,
    readonly reason: string,
    readonly canceledAt: LocalDateTime,
  ) {}

  static from(response: DrpalettePlanCancelInfoResponse): DrPaletteCancelInfoDomain {
    return new DrPaletteCancelInfoDomain(
      response.isNoShow,
      response.reason,
      LocalDateTime.parse(response.canceledAt, DateTimeFormatter.ISO_DATE_TIME),
    );
  }
}

export class DrPalettePlanDomain {
  constructor(
    readonly id: string,
    readonly partnerPatientId: string,
    readonly scheduleId: string,
    readonly dateTime: LocalDateTime,
    readonly status: EDrpalettePlanStatus,
    readonly treatments: string[],
    readonly createdAt: ZonedDateTimeEntity,
    readonly updatedAt: ZonedDateTimeEntity,
    readonly meta: AppointmentMetaType,
    readonly requestMessage?: string,
    readonly cancelInfo?: DrPaletteCancelInfoDomain,
  ) {}

  get date(): LocalDate {
    return this.dateTime.toLocalDate();
  }

  get time(): LocalTime {
    return this.dateTime.toLocalTime();
  }

  isUpdatable(): boolean {
    if (this.scheduleId === '3206') {
      // 수면 예약
      return false;
    } else if (this.scheduleId === '2488') {
      // 홈페이지 예약
      return true;
    }
    return !this.date.isEqual(LocalDate.now(DateTimeUtils.ZONE_SEOUL));
  }

  static from(response: DrPalettePlanResponse): DrPalettePlanDomain {
    if (!response.meta) {
      throw new Error('meta is required');
    }
    return new DrPalettePlanDomain(
      response.id,
      response.partnerPatientId,
      response.scheduleId,
      LocalDateTime.parse(response.dateTime),
      response.status,
      response.treatments,
      ZonedDateTimeEntity.fromNative(response.createdAt),
      ZonedDateTimeEntity.fromNative(response.updatedAt),
      AppointmentMetaType.fromMeta(response.meta),
      response.requestMessage,
      response.cancelInfo ? DrPaletteCancelInfoDomain.from(response.cancelInfo) : undefined,
    );
  }
}

export class DrPaletteScheduleDomain {
  constructor(
    readonly id: string,
    readonly name: string,
    readonly slotMinute: EDrPaletteSlotMinute,
  ) {}

  static from(response: DrPaletteScheduleResponse): DrPaletteScheduleDomain {
    return new DrPaletteScheduleDomain(response.id, response.name, response.slotMinute);
  }
}
