import { SmsVerificationEntity, SmsVerificationStatusEnum } from '../../schema';
import { ZonedDateTimeEntity } from '../../common/date-time.utils';

export class SmsVerificationDomain {
  constructor(
    public id: string,
    public status: SmsVerificationStatusEnum,
    public countryCode: string,
    public mobile: string,
    public code: string,
    public requestId: string | undefined,
    public requestedAt: ZonedDateTimeEntity | undefined,
    public statusCode: string | undefined,
    public statusName: string | undefined,
    public message: string | undefined,
    public expiresAt: ZonedDateTimeEntity | undefined,
    public createdAt: ZonedDateTimeEntity,
  ) {}

  static from(entity: SmsVerificationEntity) {
    return new SmsVerificationDomain(
      entity.id,
      entity.status,
      entity.countryCode,
      entity.mobile,
      entity.code,
      entity.requestId ? entity.requestId : undefined,
      entity.requestedAt ? ZonedDateTimeEntity.fromNative(entity.requestedAt) : undefined,
      entity.statusCode ? entity.statusCode : undefined,
      entity.statusName ? entity.statusName : undefined,
      entity.message ? entity.message : undefined,
      entity.expiresAt ? ZonedDateTimeEntity.fromNative(entity.expiresAt) : undefined,
      ZonedDateTimeEntity.fromNative(entity.createdAt),
    );
  }
}
