import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Controller, Get, HttpStatus, Param, ParseIntPipe } from '@nestjs/common';
import { DrPaletteService } from '../../dr-palette/dr-palette.service';
import * as E from 'fp-ts/Either';
import { HomeScheduleModel, ScheduleLocalDateResponse, ScheduleLocalDateTimeResponse, ScheduleResponse } from './model/home.schedule.model';
import { pipe } from 'fp-ts/function';
import { DateTimeFormatter, YearMonth } from '@js-joda/core';
import { DrPaletteScheduleResponse } from '../../dr-palette/response/dr-palette.response';
import { DrPaletteScheduleDomain } from '../../appointment/domains/appointment.domain';

@ApiTags('homepage')
@Controller({ path: 'home/schedules' })
export class HomeScheduleController {
  constructor(private readonly drPaletteService: DrPaletteService) {}

  @ApiOperation({ summary: 'get schedule from dr palette for SEYE' })
  @ApiResponse({ status: HttpStatus.OK, type: HomeScheduleModel, isArray: true })
  @Get()
  async getSchedules(): Promise<HomeScheduleModel[]> {
    return pipe(
      await this.drPaletteService.request<undefined, HomeScheduleModel[]>('GET', `/planner/v1/schedule`, undefined),
      E.getOrElseW((left) => {
        throw left;
      }),
    );
  }

  @ApiResponse({ status: HttpStatus.OK, type: ScheduleResponse })
  @Get('schedule-id/:scheduleId')
  async getSchedule(@Param('scheduleId') scheduleId: string): Promise<ScheduleResponse> {
    return pipe(
      await this.drPaletteService.request<undefined, DrPaletteScheduleResponse>('GET', `/planner/v1/schedule/${scheduleId}`, undefined),
      E.map(DrPaletteScheduleDomain.from),
      E.getOrElseW((left) => {
        throw left;
      }),
    );
  }

  @ApiOperation({ summary: 'get schedule ids day slots from dr palette for SEYE' })
  @ApiResponse({ status: HttpStatus.OK, type: ScheduleLocalDateResponse, isArray: true })
  @Get('schedule-id/:scheduleId/year-month/:yearMonth/day-slots')
  async getScheduleDaySlots(
    @Param('scheduleId', new ParseIntPipe({ optional: false })) scheduleId: number,
    @Param('yearMonth') yearMonth: string,
  ): Promise<ScheduleLocalDateResponse[]> {
    const _yearMonth = YearMonth.parse(yearMonth, DateTimeFormatter.ofPattern('yyyy-MM'));
    const from = _yearMonth.atDay(1);
    const to = _yearMonth.atEndOfMonth();
    return pipe(
      await this.drPaletteService.request<undefined, ScheduleLocalDateResponse[]>(
        'GET',
        `/planner/v1/schedule/date/${scheduleId}?from=${from}&to=${to}`,
        undefined,
      ),
      E.getOrElseW((left) => {
        throw left;
      }),
    );
  }

  @ApiOperation({ summary: 'get schedule id and dates time slots from dr palette for SEYE' })
  @ApiResponse({ status: HttpStatus.OK, type: ScheduleLocalDateTimeResponse, isArray: true })
  @Get('schedule-id/:scheduleId/day-slots/date/:date/time-slots')
  async getScheduleTimeSlots(
    @Param('scheduleId', new ParseIntPipe({ optional: false })) scheduleId: number,
    @Param('date') date: string,
  ): Promise<ScheduleLocalDateTimeResponse[]> {
    return pipe(
      await this.drPaletteService.request<undefined, ScheduleLocalDateTimeResponse[]>(
        'GET',
        `/planner/v1/schedule/dateTime/${scheduleId}?date=${date}`,
        undefined,
      ),
      E.getOrElseW((left) => {
        throw left;
      }),
    );
  }
}
