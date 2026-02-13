import { Injectable } from '@nestjs/common';
import { pipe } from 'fp-ts/function';
import * as E from 'fp-ts/Either';
import * as A from 'fp-ts/Array';
import { ErrDrPaletteBadRequest, ErrDrPaletteInternalServer } from '../dr-palette/dr-palette.error';
import { DrPalettePlanResponse, DrPaletteScheduleResponse } from '../dr-palette/response/dr-palette.response';
import { DrPaletteService } from '../dr-palette/dr-palette.service';
import { DrPalettePlanDomain, DrPaletteScheduleDomain } from './domains/appointment.domain';

@Injectable()
export class AppointmentQuery {
  constructor(private readonly drPaletteService: DrPaletteService) {}

  async getAppointment(hospitalId: string, id: string): Promise<E.Either<ErrDrPaletteBadRequest | ErrDrPaletteInternalServer, DrPalettePlanDomain>> {
    return pipe(
      await this.drPaletteService.request<undefined, DrPalettePlanResponse>('GET', `/planner/v1/plan/${id}`, undefined),
      E.map(DrPalettePlanDomain.from),
    );
  }

  async listUpcomingAppointment(
    hospitalId: string,
    mobile: string,
  ): Promise<E.Either<ErrDrPaletteBadRequest | ErrDrPaletteInternalServer, DrPalettePlanDomain[]>> {
    const params = new URLSearchParams({ mobile });
    return pipe(
      await this.drPaletteService.request<undefined, DrPalettePlanResponse[]>(
        'GET',
        `/planner/v1/seye/plans/upcoming?${params.toString()}`,
        undefined,
      ),
      E.map(A.map(DrPalettePlanDomain.from)),
    );
  }

  async getSchedule(
    hospitalId: string,
    scheduleId: string,
  ): Promise<E.Either<ErrDrPaletteBadRequest | ErrDrPaletteInternalServer, DrPaletteScheduleDomain>> {
    return pipe(
      await this.drPaletteService.request<undefined, DrPaletteScheduleResponse>('GET', `/planner/v1/schedule/${scheduleId}`, undefined),
      E.map(DrPaletteScheduleDomain.from),
    );
  }
}
