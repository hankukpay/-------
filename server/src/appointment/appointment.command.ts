import { Inject, Injectable } from '@nestjs/common';
import { DB, SEYE_DB } from '../database/database.module';
import { AppointmentTable, InfluencerAndPartnersTable } from '../schema';
import { ProductDomain } from '../product/product/domain/product.domain';
import { ErrAppointmentCreate, ErrAppointmentUpdate } from './appointment.error';
import * as E from 'fp-ts/Either';
import { eq } from 'drizzle-orm';
import { SlackService } from '../slack/slack.service';
import { ConfigService } from '@nestjs/config';
import { DrPaletteService } from '../dr-palette/dr-palette.service';
import { HomeAppointmentParam, HomeAppointmentUpdateParam } from '../home/rest/param/home.appointment.param';
import {
  DrPaletteCancelPlanRequest,
  DrPaletteCreatePlanRequest,
  DrPaletteUpdatePlanRequest,
} from '../dr-palette/request/dr-palette-make-appointment.request';
import { DrPalettePlanResponse } from '../dr-palette/response/dr-palette.response';
import { ErrDrPaletteBadRequest, ErrDrPaletteInternalServer } from '../dr-palette/dr-palette.error';
import { AppointmentCompleteSlackDomain, AppointmentCreateDomain, DrPalettePlanDomain } from './domains/appointment.domain';
import { AppointmentQuery } from './appointment.query';

@Injectable()
export class AppointmentCommand {
  private readonly seyeWebhookUrl: string | undefined;

  private readonly weavrcareWebhookUrl: string | undefined;

  constructor(
    @Inject(SEYE_DB)
    private readonly db: DB,
    private readonly slackService: SlackService,
    private readonly config: ConfigService,
    private readonly drPaletteService: DrPaletteService,
    private readonly appointmentQuery: AppointmentQuery,
  ) {
    this.weavrcareWebhookUrl = this.config.get('SLACK_WEAVRCARE_WEBHOOK_URL');
    this.seyeWebhookUrl = this.config.get('SLACK_SEYECLINIC_WEBHOOK_URL');
  }

  async create(
    param: HomeAppointmentParam,
    products: ProductDomain[],
  ): Promise<E.Either<ErrDrPaletteBadRequest | ErrDrPaletteInternalServer | ErrAppointmentCreate, DrPalettePlanResponse>> {
    const referralInfo = param.referralCode ? await this.getReferralInfo(param.referralCode) : undefined;

    const result = await this.drPaletteService.request<DrPaletteCreatePlanRequest, DrPalettePlanResponse>(
      'POST',
      '/planner/v1/plan',
      DrPaletteCreatePlanRequest.from(param, products, referralInfo),
    );

    if (E.isLeft(result)) {
      console.log(`DrPalette make appointment failed: ${result.left.name} ${result.left.message} ${result.left.messageForDebug}`);
      return result;
    }

    const created = await this.createAppointment(AppointmentCreateDomain.from(param, products, result.right.id));
    if (E.isLeft(created)) {
      console.log(`SeYe Clinic appointment create failed: ${created.left.name} ${created.left.message} ${created.left.messageForDebug}`);
      return created;
    }

    await this.sendCompleteSlackMessage(AppointmentCompleteSlackDomain.from(param, products));

    return result;
  }

  async update(
    hospitalId: string,
    id: string,
    param: HomeAppointmentUpdateParam,
    products: ProductDomain[],
  ): Promise<E.Either<ErrDrPaletteBadRequest | ErrDrPaletteInternalServer | ErrAppointmentUpdate, DrPalettePlanResponse>> {
    const planOrErr = await this.appointmentQuery.getAppointment(hospitalId, id);
    if (E.isLeft(planOrErr)) {
      console.log(`get appointment failed: ${planOrErr.left.name} ${planOrErr.left.message} ${planOrErr.left.messageForDebug}`);
      return planOrErr;
    }

    if (!planOrErr.right.isUpdatable()) {
      return E.left(new ErrAppointmentUpdate());
    }

    // update
    const updatedPalette = await this.drPaletteService.request<DrPaletteUpdatePlanRequest, DrPalettePlanResponse>(
      'PATCH',
      `/planner/v1/plan/${id}`,
      DrPaletteUpdatePlanRequest.from(param, products, planOrErr.right),
    );
    if (E.isLeft(updatedPalette)) {
      console.log(`update appointment failed: ${updatedPalette.left.name} ${updatedPalette.left.message} ${updatedPalette.left.messageForDebug}`);
      return updatedPalette;
    }

    const updated = await this.reschedule(id, param, products);
    if (E.isLeft(updated)) {
      console.log(`reschedule appointment failed: ${updated.left.name} ${updated.left.message} ${updated.left.messageForDebug}`);
      return updated;
    }

    return updatedPalette;
  }

  async cancel(
    hospitalId: string,
    id: string,
  ): Promise<E.Either<ErrDrPaletteBadRequest | ErrDrPaletteInternalServer | ErrAppointmentUpdate, DrPalettePlanDomain>> {
    // Get appointment details before cancellation
    const appointment = await this.appointmentQuery.getAppointment(hospitalId, id);
    if (E.isLeft(appointment)) {
      console.log(`get appointment failed: ${appointment.left.name} ${appointment.left.message} ${appointment.left.messageForDebug}`);
      return appointment;
    }

    if (!appointment.right.isUpdatable()) {
      return E.left(new ErrAppointmentUpdate());
    }

    const canceled = await this.drPaletteService.request<DrPaletteCancelPlanRequest, DrPalettePlanResponse>(
      'DELETE',
      `/planner/v1/plan/${id}`,
      DrPaletteCancelPlanRequest.default(),
    );
    if (E.isLeft(canceled)) {
      console.log(`cancel appointment failed: ${canceled.left.name} ${canceled.left.message} ${canceled.left.messageForDebug}`);
      return canceled;
    }

    // Soft delete in our DB
    const updated = await this.softDelete(id);
    if (E.isLeft(updated)) {
      console.log(`soft delete appointment failed: ${updated.left.name} ${updated.left.message} ${updated.left.messageForDebug}`);
      return updated;
    }

    return appointment;
  }

  async updateEmailSent(id: string, emailRequestId: string): Promise<E.Either<ErrAppointmentUpdate, number>> {
    try {
      const queryResult = await this.db
        .update(AppointmentTable)
        .set({ emailRequestId: emailRequestId })
        .where(eq(AppointmentTable.appointmentId, id))
        .returning({ updatedId: AppointmentTable.id });

      if (queryResult.length === 0) {
        return E.left(new ErrAppointmentUpdate(`failed to update appointment : queryResult.length === 0`));
      }
      return E.right(queryResult[0].updatedId);
    } catch (e) {
      if (e instanceof Error) {
        return E.left(new ErrAppointmentUpdate(e.message));
      }
      return E.left(new ErrAppointmentUpdate('unknown error'));
    }
  }

  private async softDelete(id: string): Promise<E.Either<ErrAppointmentUpdate, number>> {
    try {
      const queryResult = await this.db
        .update(AppointmentTable)
        .set({ deletedAt: new Date() })
        .where(eq(AppointmentTable.appointmentId, id))
        .returning({ updatedId: AppointmentTable.id });
      if (queryResult.length === 0) {
        return E.left(new ErrAppointmentUpdate(`failed to update appointment : queryResult.length === 0`));
      }
      return E.right(queryResult[0].updatedId);
    } catch (e) {
      if (e instanceof Error) {
        return E.left(new ErrAppointmentUpdate(e.message));
      }
      return E.left(new ErrAppointmentUpdate('unknown error'));
    }
  }

  private async reschedule(
    id: string,
    param: HomeAppointmentUpdateParam,
    products: ProductDomain[],
  ): Promise<E.Either<ErrAppointmentUpdate, number>> {
    try {
      const queryResult = await this.db
        .update(AppointmentTable)
        .set({
          updatedAt: new Date(),
          date: param.date,
          time: param.time,
          requestDetails: param.requestDetails,
          products: products.map((product) => ({
            code: product.code ?? 'undefined',
            amount: product.amount ?? 0,
            isEventActive: product.isEventActive,
          })),
        })
        .where(eq(AppointmentTable.appointmentId, id))
        .returning({ updatedId: AppointmentTable.id });
      if (queryResult.length === 0) {
        return E.left(new ErrAppointmentUpdate(`failed to update appointment : queryResult.length === 0`));
      }
      return E.right(queryResult[0].updatedId);
    } catch (e) {
      if (e instanceof Error) {
        return E.left(new ErrAppointmentUpdate(e.message));
      }
      return E.left(new ErrAppointmentUpdate('unknown error'));
    }
  }

  private async sendCompleteSlackMessage(slackDomain: AppointmentCompleteSlackDomain) {
    const title = slackDomain.getTitle();
    const body = slackDomain.getBody();
    const weavrcare = this.weavrcareWebhookUrl
      ? await this.slackService.send({
          webhookUrl: this.weavrcareWebhookUrl,
          title,
          body,
        })
      : E.right(undefined);

    const seye = this.seyeWebhookUrl
      ? await this.slackService.send({
          webhookUrl: this.seyeWebhookUrl,
          title,
          body,
        })
      : E.right(undefined);

    return E.isLeft(weavrcare) ? weavrcare : seye;
  }

  private async createAppointment(createDomain: AppointmentCreateDomain): Promise<E.Either<ErrAppointmentCreate, number>> {
    try {
      const queryResult = await this.db.insert(AppointmentTable).values(createDomain.getNewEntity()).returning({ insertedId: AppointmentTable.id });
      if (queryResult.length === 0) {
        return E.left(new ErrAppointmentCreate(`failed to create appointment : queryResult.length === 0`));
      }
      return E.right(queryResult[0].insertedId);
    } catch (e) {
      if (e instanceof Error) {
        return E.left(new ErrAppointmentCreate(e.message));
      }
      return E.left(new ErrAppointmentCreate('unknown error'));
    }
  }

  private async getReferralInfo(referralCode: string) {
    const resp = await this.db.select().from(InfluencerAndPartnersTable).where(eq(InfluencerAndPartnersTable.code, referralCode));
    return resp?.at(0);
  }
}
