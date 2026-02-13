import { ApiBody, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Body, Controller, Get, HttpStatus, Param, ParseArrayPipe, Patch, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { HomeAppointmentParam, HomeAppointmentUpdateParam } from './param/home.appointment.param';
import { AppointmentMailCommand } from '../../appointment/appointment-mail.command';
import { Request, Response } from 'express';
import * as E from 'fp-ts/Either';
import { ProductQuery } from '../../product/product/product.query';
import { AppointmentCommand } from '../../appointment/appointment.command';
import { HomeAppointmentContentModel, HomeAppointmentIdModel } from './model/home.appointment.model';
import { DefaultResponseModel } from '../../common/default-response.model';
import { AppointmentQuery } from '../../appointment/appointment.query';
import * as _ from 'lodash';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard';
import { API_OPERATION_DESCRIPTION_WITH_BEARER } from '../../common/constants';
import { SEYEPayload } from '../../token/domain/token.domain';

@ApiTags('homepage / appointments')
@Controller({ path: 'home/appointments' })
export class HomeAppointmentController {
  constructor(
    private readonly appointmentMailCommand: AppointmentMailCommand,
    private readonly appointmentCommand: AppointmentCommand,
    private readonly productQuery: ProductQuery,
    private readonly appointmentQuery: AppointmentQuery,
  ) {}

  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get appointment', description: API_OPERATION_DESCRIPTION_WITH_BEARER })
  @ApiQuery({ name: 'hospitalId', required: true })
  @ApiResponse({ status: 200, type: HomeAppointmentContentModel })
  @Get('/appointment-id/:appointmentId')
  async getAppointment(@Param('appointmentId') appointmentId: string, @Query('hospitalId') hospitalId: string) {
    // get
    const target = await this.appointmentQuery.getAppointment(hospitalId, appointmentId);
    if (E.isLeft(target)) {
      console.log(`get appointment failed: ${target.left.name} ${target.left.message} ${target.left.messageForDebug}`);
      throw target.left;
    }

    if (!target.right.meta.productCodesArray.length) {
      console.log(`productCodes is empty`);
      throw new Error('productCodes is empty');
    }

    const products = await this.productQuery.listByCodes(target.right.meta.productCodesArray);
    return HomeAppointmentContentModel.from(target.right, products);
  }

  @UseGuards(JwtAuthGuard)
  @Get('upcoming')
  @ApiOperation({ summary: 'Get upcoming appointments', description: API_OPERATION_DESCRIPTION_WITH_BEARER })
  @ApiQuery({ name: 'hospitalId', required: true })
  @ApiResponse({ status: 200, type: HomeAppointmentContentModel, isArray: true })
  async listUpcomingAppointment(@Req() req: Request, @Query('hospitalId') hospitalId: string): Promise<HomeAppointmentContentModel[]> {
    const user = req.user as SEYEPayload;
    const target = await this.appointmentQuery.listUpcomingAppointment(hospitalId, user.sub);
    if (E.isLeft(target)) {
      console.log(`list upcoming appointment failed: ${target.left.name} ${target.left.message} ${target.left.messageForDebug}`);
      throw target.left;
    }

    const list = target.right;
    // get all product codes
    const productCodes = _.flatten(list.map((e) => e.meta.productCodesArray));
    const products = await this.productQuery.listByCodes(_.uniq(productCodes));

    return list.map((e) => {
      const targetProducts = e.meta.productCodesArray.map((code) => products.find((product) => product.code === code));
      // filter out undefined
      return HomeAppointmentContentModel.from(
        e,
        targetProducts.filter((e) => !_.isNil(e)),
      );
    });
  }

  @ApiOperation({ summary: 'make appointment' })
  @ApiResponse({ status: HttpStatus.OK, type: HomeAppointmentIdModel })
  @Post()
  async createAppointment(@Body() param: HomeAppointmentParam, @Res() res: Response): Promise<void> {
    const products = await this.productQuery.listByIds(param.productIds);
    // Dr Palette API call
    const result = await this.appointmentCommand.create(param, products);
    if (E.isLeft(result)) {
      throw result.left;
    }
    const appointmentId = result.right.id;

    // Email
    const sent = await this.appointmentMailCommand.sendAppointmentCompleteMail(res, {
      languageType: param.languageType,
      appointmentId,
      name: param.name,
      countryCode: param.countryCode,
      mobile: param.mobile,
      email: param.email,
      date: param.date,
      time: param.time,
      items: products.map((p) => {
        const translation = p.translations.find((t) => t.languageType === param.languageType);
        return { title: translation?.name ?? 'N/A' };
      }),
    });
    if (E.isLeft(sent)) {
      console.log(`Email send failed: ${sent.left.name} ${sent.left.message} ${sent.left.messageForDebug}`);
      throw sent.left;
    }

    // Update email sent
    const updated = await this.appointmentCommand.updateEmailSent(appointmentId, sent.right);
    if (E.isLeft(updated)) {
      console.log(`Email sent update failed: ${updated.left.name} ${updated.left.message} ${updated.left.messageForDebug}`);
      throw updated.left;
    }
    res.send(HomeAppointmentIdModel.from(appointmentId));
  }

  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update appointment', description: API_OPERATION_DESCRIPTION_WITH_BEARER })
  @ApiBody({ type: HomeAppointmentUpdateParam })
  @ApiQuery({ name: 'hospitalId', required: true })
  @ApiResponse({ status: 200, type: DefaultResponseModel })
  @Patch('/appointment-id/:appointmentId')
  async updateAppointment(
    @Param('appointmentId') appointmentId: string,
    @Query('hospitalId') hospitalId: string,
    @Body() param: HomeAppointmentUpdateParam,
    @Res() res: Response,
  ): Promise<void> {
    const products = await this.productQuery.listByIds(param.productIds);

    // Update in Dr Palette
    const updated = await this.appointmentCommand.update(hospitalId, appointmentId, param, products);
    if (E.isLeft(updated)) {
      throw updated.left;
    }

    // Send update email
    const sent = await this.appointmentMailCommand.sendAppointmentCompleteMail(res, {
      languageType: param.languageType,
      appointmentId,
      name: param.name,
      countryCode: param.countryCode,
      mobile: param.mobile,
      email: param.email,
      date: param.date,
      time: param.time,
      items: products.map((p) => {
        const translation = p.translations.find((t) => t.languageType === param.languageType);
        return { title: translation?.name ?? 'N/A' };
      }),
      status: 'update',
    });
    if (E.isLeft(sent)) {
      console.log(`Email send failed: ${sent.left.name} ${sent.left.message} ${sent.left.messageForDebug}`);
      throw sent.left;
    }

    res.send(DefaultResponseModel.success());
  }

  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Cancel appointment', description: API_OPERATION_DESCRIPTION_WITH_BEARER })
  @ApiQuery({ name: 'hospitalId', required: true })
  @ApiResponse({ status: 200, type: DefaultResponseModel })
  @Patch('/appointment-id/:appointmentId/cancel')
  async cancelAppointment(
    @Param('appointmentId') appointmentId: string,
    @Query('hospitalId') hospitalId: string,
    @Res() res: Response,
  ): Promise<void> {
    // Cancel in Dr Palette
    const appointment = await this.appointmentCommand.cancel(hospitalId, appointmentId);
    if (E.isLeft(appointment)) {
      throw appointment.left;
    }
    // Get products for email
    const products = await this.productQuery.listByCodes(appointment.right.meta.productCodesArray);

    // Send cancellation email
    const sent = await this.appointmentMailCommand.sendAppointmentCompleteMail(res, {
      languageType: appointment.right.meta.appointeeLanguage as any,
      appointmentId,
      name: appointment.right.meta.appointeeName,
      countryCode: appointment.right.meta.appointeeCountryCode,
      mobile: appointment.right.meta.appointeeMobile,
      email: appointment.right.meta.appointeeEmail,
      date: appointment.right.date.toString(),
      time: appointment.right.time.toString(),
      items: products.map((p) => {
        const translation = p.translations.find((t) => t.languageType === appointment.right.meta.appointeeLanguage);
        return { title: translation?.name ?? 'N/A' };
      }),
      status: 'cancel',
    });
    if (E.isLeft(sent)) {
      console.log(`Email send failed: ${sent.left.name} ${sent.left.message} ${sent.left.messageForDebug}`);
      throw sent.left;
    }

    res.send(DefaultResponseModel.success());
  }
}
