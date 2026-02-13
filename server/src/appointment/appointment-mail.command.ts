import { Injectable } from '@nestjs/common';
import { Response } from 'express';
import { EmailService } from '../email/email.service';
import * as E from 'fp-ts/Either';
import { ErrEmailBadRequest } from '../email/email.error';
import { LocalDateTime } from '@js-joda/core';
import { DateTimeUtils } from '../common/date-time.utils';
import { LanguageTypeEnum, LanguageTypeOption } from '../schema';

type AppointmentStatus = 'create' | 'update' | 'cancel';

interface AppointmentMailParams {
  languageType: LanguageTypeOption;
  appointmentId: string;
  name: string;
  countryCode: string;
  mobile: string;
  email: string;
  date: string;
  time: string;
  items: Array<{ title: string }>;
  status?: AppointmentStatus;
}

const EMAIL_SUBJECTS = {
  create: {
    ko: (name: string) => `예약 안내: ${name} 님`,
    zh: (name: string) => `预约完成: ${name}`,
    ja: (name: string) => `予約完了: ${name}`,
    en: (name: string) => `Appointment Complete: ${name}`,
  },
  update: {
    ko: (name: string) => `예약 변경 안내: ${name} 님`,
    zh: (name: string) => `预约变更: ${name}`,
    ja: (name: string) => `予約変更: ${name}`,
    en: (name: string) => `Appointment Changed: ${name}`,
  },
  cancel: {
    ko: (name: string) => `예약 취소 안내: ${name} 님`,
    zh: (name: string) => `预约取消: ${name}`,
    ja: (name: string) => `予約取消: ${name}`,
    en: (name: string) => `Appointment Cancelled: ${name}`,
  },
} as const;

const STATUS_TEXT = {
  create: 'Complete',
  update: 'Updated',
  cancel: 'Cancelled',
} as const;

@Injectable()
export class AppointmentMailCommand {
  constructor(private readonly emailService: EmailService) {}

  async sendAppointmentCompleteMail(res: Response, params: AppointmentMailParams): Promise<E.Either<ErrEmailBadRequest, string>> {
    const { status = 'create', ...mailParams } = params;
    const formattedDate = this.formatDate(mailParams.date, mailParams.time);

    return await this.emailService.sendSimpleEmail({
      subject: this.getSubject(status, mailParams.languageType, mailParams.name, formattedDate),
      html: await this.renderTemplate(res, { ...mailParams, status }),
      text: this.getPlainText(mailParams.appointmentId, status),
      addresses: [mailParams.email],
    });
  }

  private getSubject(status: AppointmentStatus, language: LanguageTypeOption, name: string, formattedDate: string): string {
    const subjectFn = EMAIL_SUBJECTS[status][language] || EMAIL_SUBJECTS[status].en;
    return `Seye Clinic ${subjectFn(name)} ${formattedDate} KST`;
  }

  private formatDate(date: string, time: string): string {
    const dateTime = LocalDateTime.parse(`${date} ${time}`, DateTimeUtils.yyyy_MM_dd_HH_mm);
    return dateTime.format(DateTimeUtils.EEE_MMM_dd);
  }

  private getPlainText(appointmentId: string, status: AppointmentStatus): string {
    return `Appointment ${STATUS_TEXT[status]} - ${appointmentId}`;
  }

  private async renderTemplate(
    res: Response,
    params: Omit<AppointmentMailParams, 'status'> & {
      status: AppointmentStatus;
    },
  ): Promise<string> {
    const templateName = `appointment-complete-${params.languageType}`;

    return new Promise((resolve, reject) => {
      if (!LanguageTypeEnum.enumValues.includes(params.languageType)) {
        reject(new Error(`Unsupported language type: ${params.languageType}`));
        return;
      }

      res.app.render(templateName, params, (err, html) => {
        if (err) {
          console.error(`Template rendering failed: ${err.message}`);
          reject(err);
          return;
        }
        resolve(html);
      });
    });
  }
}
