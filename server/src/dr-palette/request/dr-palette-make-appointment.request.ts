import { ProductDomain } from '../../product/product/domain/product.domain';
import { HomeAppointmentParam, HomeAppointmentUpdateParam } from '../../home/rest/param/home.appointment.param';
import { AppointmentMetaType } from '../../common/appointment.utils';
import { InfluencerAndPartnerEntity } from '../../schema';
import { DayOfWeek, LocalDate, LocalDateTime } from '@js-joda/core';
import { EDrpalettePlanStatus } from '../response/dr-palette.response';
import { DateTimeUtils } from '../../common/date-time.utils';
import { DrPalettePlanDomain } from '../../appointment/domains/appointment.domain';

export class DrpalettePlanPatient {
  constructor(
    readonly id: string,
    readonly name: string,
    readonly phone: string,
    readonly birthDate: LocalDate | null,
  ) {}

  static fromHomeParam(param: HomeAppointmentParam): DrpalettePlanPatient {
    return new DrpalettePlanPatient(param.patientId, param.name, param.phoneNumber, param.birthDate ? LocalDate.parse(param.birthDate) : null);
  }
}

export class DrPaletteCreatePlanRequest {
  constructor(
    readonly scheduleId: string,
    readonly patient: DrpalettePlanPatient,
    readonly dateTime: LocalDateTime,
    readonly status: EDrpalettePlanStatus.REQUESTED | EDrpalettePlanStatus.CONFIRMED,
    readonly treatments: string[],
    readonly requestMessage?: string,
    readonly meta?: AppointmentMetaType,
    readonly interviewId: string = '1661',
  ) {}

  static from(param: HomeAppointmentParam, products: ProductDomain[], referralInfo?: InfluencerAndPartnerEntity): DrPaletteCreatePlanRequest {
    return new DrPaletteCreatePlanRequest(
      param.scheduleId,
      DrpalettePlanPatient.fromHomeParam(param),
      param.dateTime,
      getBookingStatus(param.dateTime),
      [],
      AppointmentMetaType.memo(param, products, referralInfo),
      AppointmentMetaType.fromHomeParam(param, products),
    );
  }
}

export class DrPaletteUpdatePlanRequest {
  constructor(
    readonly scheduleId: string,
    readonly dateTime: LocalDateTime,
    readonly status: EDrpalettePlanStatus.REQUESTED | EDrpalettePlanStatus.CONFIRMED,
    readonly meta?: AppointmentMetaType,
  ) {}

  static from(param: HomeAppointmentUpdateParam, products: ProductDomain[], plan: DrPalettePlanDomain) {
    return new DrPaletteUpdatePlanRequest(
      plan.scheduleId,
      param.dateTime,
      getBookingStatus(param.dateTime),
      AppointmentMetaType.fromHomeParam(param, products),
    );
  }
}

export class DrPaletteCancelPlanRequest {
  constructor(
    readonly isNoShow: boolean,
    readonly reason: string | null,
  ) {}

  static default(): DrPaletteCancelPlanRequest {
    return new DrPaletteCancelPlanRequest(false, null);
  }
}

/**
 * 1. **관리자 확인 후 확정**
 *  당일 예약 또는 전날 평일 저녁 8시 부터, 주말 저녁 6시 부터의 신청 건
 * 2. **예약 신청과 동시에 확정**
 *  전날 평일 저녁 8시 전, 주말 저녁 6시 전까지의 신청 건 (위 조건 외)
 */
function getBookingStatus(dateTime: LocalDateTime): EDrpalettePlanStatus.REQUESTED | EDrpalettePlanStatus.CONFIRMED {
  const now = LocalDateTime.now(DateTimeUtils.ZONE_SEOUL);

  if (now.toLocalDate().equals(dateTime.toLocalDate())) {
    return EDrpalettePlanStatus.REQUESTED;
  }

  const tomorrow = now.plusDays(1).toLocalDate();
  const isWeekend = [DayOfWeek.SATURDAY, DayOfWeek.SUNDAY].includes(now.dayOfWeek());
  const isTomorrow = tomorrow.equals(dateTime.toLocalDate());
  const closedHour = isWeekend ? 18 : 20;
  if (isTomorrow && now.hour() >= closedHour) {
    return EDrpalettePlanStatus.REQUESTED;
  }

  return EDrpalettePlanStatus.CONFIRMED;
}
