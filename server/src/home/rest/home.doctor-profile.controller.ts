import { Controller, Get, HttpStatus, Query } from '@nestjs/common';
import { DoctorProfileQuery, Locale, LocaleType } from '../../doctor-profilee/doctor-profile.query';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { DoctorProfileModel } from './model/home.doctor-profile.model';
import * as Joi from 'joi';

@ApiTags('homepage')
@Controller({ path: 'home/doctor-profile' })
export class HomeDoctorProfileController {
  constructor(private readonly query: DoctorProfileQuery) {}

  @ApiOperation({ summary: 'list doctor profiles' })
  @ApiResponse({ status: HttpStatus.OK, type: DoctorProfileModel, isArray: true })
  @Get('list')
  async list(@Query('locale') locale: LocaleType): Promise<DoctorProfileModel[]> {
    Joi.assert(
      locale,
      Joi.string()
        .valid(...Locale)
        .required(),
    );
    return (await this.query.list(locale)).map((e) => DoctorProfileModel.from(e));
  }
}
