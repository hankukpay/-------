import { Inject, Injectable } from '@nestjs/common';
import { SmsVerificationSendCodeParam } from './rest/param/sms-verification.param';
import { DB, SEYE_DB } from '../database/database.module';
import * as _ from 'lodash';
import { NewSmsVerificationEntity, SmsVerificationStatusEnum, SmsVerificationTable } from '../schema';
import * as O from 'fp-ts/Option';
import * as E from 'fp-ts/Either';
import { eq } from 'drizzle-orm';
import { DateTimeUtils, ZonedDateTimeEntity } from '../common/date-time.utils';
import {
  ErrSMSAlreadyVerified,
  ErrSMSVerificationCreate,
  ErrSMSVerificationExpired,
  ErrSMSVerificationInvalidId,
  ErrSMSVerificationNotFound,
  ErrSMSVerificationUpdate,
} from './sms-verification.error';
import { BizSmsService } from '../biz-sms/biz-sms.service';
import { LocalDateTime, ZonedDateTime } from '@js-joda/core';
import { SmsVerificationDomain } from './domain/sms-verification.domain';
import { ToastSmsService } from '../toast/toast-sms.service';

@Injectable()
export class SmsVerificationService {
  constructor(
    @Inject(SEYE_DB)
    private readonly db: DB,
    private readonly bizSmsService: BizSmsService,
    private readonly toastSmsService: ToastSmsService,
  ) {}

  async sendCode(param: { countryCode: string; mobile: string }): Promise<E.Either<Error, string>> {
    const target = this.paramToNewEntity(param);
    const init = await this.insertItemRetuningId(target);
    if (E.isLeft(init)) {
      return init;
    }

    // const sent = await this.bizSmsService.sendCommonSMS(this.getContent(target.code), param.countryCode, [param.mobile]);
    const sent = await this.toastSmsService.sendCommonSMS(this.getContent(target.code), param.countryCode, [param.mobile]);
    if (E.isLeft(sent)) {
      await this.updateSendFail(init.right, JSON.stringify(sent.left));
      return sent;
    }

    const id = init.right;
    const requestedAt = ZonedDateTime.of(LocalDateTime.parse(sent.right.requestTime, DateTimeUtils.ISO_STANDARD_DATE_TIME), DateTimeUtils.ZONE_SEOUL);

    const update = await this.updateSendRequestInfo(id, {
      requestId: sent.right.requestId,
      requestedAt: ZonedDateTimeEntity.fromJoda(requestedAt),
      statusCode: sent.right.statusCode,
      statusName: sent.right.statusName,
      expiresAt: ZonedDateTimeEntity.fromJoda(requestedAt.plusMinutes(10)), //+ 10분,
    });

    if (E.isLeft(update)) {
      await this.updateSendFail(init.right, JSON.stringify(update.left));
      return update;
    }

    return E.right(id);
  }

  async verificationCode(
    id: string,
    code: string,
  ): Promise<E.Either<ErrSMSVerificationInvalidId | ErrSMSVerificationExpired | ErrSMSAlreadyVerified, boolean>> {
    const getOrErr = await this.getById(id);
    if (E.isLeft(getOrErr)) {
      return E.left(new ErrSMSVerificationInvalidId(id));
    }
    const entity = getOrErr.right;
    const currentTime = DateTimeUtils.utcNow().toInstant().toEpochMilli();
    if (_.isNil(entity.expiresAt)) {
      return E.left(new ErrSMSVerificationInvalidId('expiresAt is null'));
    }
    switch (entity.status) {
      case 'SENT': {
        if (entity.expiresAt.toEpochMilli() > currentTime) {
          return E.right(entity.code === code);
        } else {
          await this.updateStatus(id, 'EXPIRED');
          return E.left(new ErrSMSVerificationExpired(entity.expiresAt.toISOString()));
        }
      }
      case 'VERIFIED': {
        return E.left(new ErrSMSAlreadyVerified(id));
      }
      case 'EXPIRED':
        return E.left(new ErrSMSVerificationExpired(entity.expiresAt.toISOString()));
      case 'FAIL':
      case 'INIT':
        return E.left(new ErrSMSVerificationInvalidId(id));
    }
  }

  paramToNewEntity(param: SmsVerificationSendCodeParam): NewSmsVerificationEntity {
    return {
      countryCode: param.countryCode,
      mobile: param.mobile,
      code: this.getCode(),
    } as NewSmsVerificationEntity;
  }

  private getCode(): string {
    const numbers = _.range(6).map(() => _.random(0, 9));
    return numbers.join('');
  }

  private getContent(code: string): string {
    const com = 'SEYE CLINIC';
    return `[${com}] verification code: ${code}`;
  }

  async getById(id: string): Promise<E.Either<ErrSMSVerificationNotFound, SmsVerificationDomain>> {
    const queryResult = await this.db.select().from(SmsVerificationTable).where(eq(SmsVerificationTable.id, id));
    const entity = O.fromNullable(queryResult[0]);
    if (O.isNone(entity)) {
      return E.left(new ErrSMSVerificationNotFound(id));
    }
    return E.right(SmsVerificationDomain.from(entity.value));
  }

  async insertItemRetuningId(entity: NewSmsVerificationEntity): Promise<E.Either<Error, string>> {
    try {
      const queryResult = await this.db.insert(SmsVerificationTable).values(entity).returning({ insertedId: SmsVerificationTable.id });
      const stringIdOrNull = O.fromNullable<string>(queryResult[0].insertedId);
      if (O.isNone(stringIdOrNull)) {
        return E.left(new ErrSMSVerificationCreate(''));
      }
      return E.right(stringIdOrNull.value);
    } catch (e) {
      if (e instanceof Error) {
        return E.left(new ErrSMSVerificationCreate(e.message));
      }
      return E.left(new ErrSMSVerificationCreate('unknown error'));
    }
  }

  async updateSendRequestInfo(
    id: string,
    args: {
      requestId: string;
      requestedAt: ZonedDateTimeEntity;
      statusCode: string;
      statusName: string;
      expiresAt: ZonedDateTimeEntity;
    },
  ) {
    try {
      const queryResult = await this.db
        .update(SmsVerificationTable)
        .set({
          status: 'SENT',
          requestId: args.requestId,
          requestedAt: args.requestedAt,
          statusCode: args.statusCode,
          statusName: args.statusName,
          expiresAt: args.expiresAt,
        })
        .where(eq(SmsVerificationTable.id, id))
        .returning({ updatedId: SmsVerificationTable.id });
      const updatedId = O.fromNullable(queryResult[0]);
      if (O.isNone(updatedId)) {
        return E.left(new ErrSMSVerificationUpdate(id));
      }
      return E.right(updatedId.value);
    } catch (e) {
      if (e instanceof Error) {
        return E.left(new ErrSMSVerificationUpdate(e.message));
      }
      return E.left(new ErrSMSVerificationUpdate('unknown error'));
    }
  }

  async updateSendFail(id: string, message: string) {
    try {
      const queryResult = await this.db
        .update(SmsVerificationTable)
        .set({
          status: 'FAIL',
          message: message,
          expiresAt: ZonedDateTimeEntity.utcNow(),
        })
        .where(eq(SmsVerificationTable.id, id))
        .returning({ updatedId: SmsVerificationTable.id });
      const updatedId = O.fromNullable(queryResult[0]);
      if (O.isNone(updatedId)) {
        return E.left(new ErrSMSVerificationUpdate(id));
      }
      return E.right(updatedId.value);
    } catch (e) {
      if (e instanceof Error) {
        return E.left(new ErrSMSVerificationUpdate(e.message));
      }
      return E.left(new ErrSMSVerificationUpdate('unknown error'));
    }
  }

  async updateStatus(id: string, status: SmsVerificationStatusEnum) {
    try {
      const queryResult = await this.db
        .update(SmsVerificationTable)
        .set({
          status: status,
        })
        .where(eq(SmsVerificationTable.id, id))
        .returning({ updatedId: SmsVerificationTable.id });
      const updatedId = O.fromNullable(queryResult[0]);
      if (O.isNone(updatedId)) {
        return E.left(new ErrSMSVerificationUpdate(id));
      }
      return E.right(updatedId.value);
    } catch (e) {
      if (e instanceof Error) {
        return E.left(new ErrSMSVerificationUpdate(e.message));
      }
      return E.left(new ErrSMSVerificationUpdate('unknown error'));
    }
  }
}
