import { convert, DateTimeFormatter, Instant, nativeJs, ZonedDateTime, ZoneId } from '@js-joda/core';
import '@js-joda/timezone';
import { Locale } from '@js-joda/locale_en';

export class DateTimeUtils {
  public static readonly ZONE_UTC = ZoneId.of('UTC');
  public static readonly ZONE_SEOUL = ZoneId.of('Asia/Seoul');
  public static readonly ISO_STANDARD_DATE_TIME = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSS");
  public static readonly ISO_ZONED_DATE_TIME = DateTimeFormatter.ISO_ZONED_DATE_TIME;
  public static readonly yyyy_MM_dd_HH_mm = DateTimeFormatter.ofPattern('yyyy-MM-dd HH:mm').withLocale(Locale.US);
  public static readonly EEE_MMM_dd = DateTimeFormatter.ofPattern('EEE MMM dd HH:mm').withLocale(Locale.US);

  static utcNow() {
    return ZonedDateTime.now(this.ZONE_SEOUL);
  }

  static parseIsoZonedDateTime(dateTime: string): ZonedDateTimeEntity {
    return ZonedDateTimeEntity.fromJoda(ZonedDateTime.parse(dateTime, this.ISO_ZONED_DATE_TIME));
  }
}

export class ZonedDateTimeEntity extends Date {
  static fromJoda(jodaDate: ZonedDateTime): ZonedDateTimeEntity {
    return new this(convert(jodaDate).toDate());
  }

  static fromNative(nativeDate: Date | string): ZonedDateTimeEntity {
    return new this(nativeDate);
  }

  static utcNow(): ZonedDateTimeEntity {
    return this.fromJoda(ZonedDateTime.now(DateTimeUtils.ZONE_UTC));
  }

  toJoda(): ZonedDateTime {
    return ZonedDateTime.from(nativeJs(this));
  }

  isBefore(entity: ZonedDateTimeEntity): boolean {
    return this.toJoda().isBefore(entity.toJoda());
  }

  isAfter(entity: ZonedDateTimeEntity): boolean {
    return this.toJoda().isAfter(entity.toJoda());
  }

  toEpochMilli(): number {
    return this.toJoda().toInstant().toEpochMilli();
  }

  static fromUTCEpochSecond(epoch: number): ZonedDateTimeEntity {
    return ZonedDateTimeEntity.fromJoda(Instant.ofEpochSecond(epoch).atZone(ZoneId.UTC));
  }
}
