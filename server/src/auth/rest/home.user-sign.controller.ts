import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Body, Controller, HttpStatus, Post, Req, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import { HomepageUserSignInModel } from './model/user-sign.model';
import { Request, Response } from 'express';
import { TokenCommand } from '../../token/token.command';
import { SmsVerificationGuard } from '../guard/sms-verification.guard';
import { PhoneNumberUtils } from '../../common/phone-number.utils';
import * as E from 'fp-ts/Either';
import { SmsVerificationService } from '../../sms-verification/sms-verification.service';
import { HomepageUserSignInParam } from './param/user-sign-up.param';
import { DefaultResponseModel } from '../../common/default-response.model';
import { JwtAuthGuard } from '../guard/jwt-auth.guard';
import { SEYEPayload } from '../../token/domain/token.domain';
import { API_OPERATION_DESCRIPTION_WITH_BEARER, COOKIE_ACCESS_TOKEN } from '../../common/constants';

@ApiTags('homepage / user')
@Controller({ path: 'home/sign' })
export class HomeUserSignController {
  constructor(
    private readonly tokenCommand: TokenCommand,
    private readonly smsVerificationService: SmsVerificationService,
  ) {}

  @ApiOperation({ summary: 'user login' })
  @ApiResponse({ status: HttpStatus.OK, type: HomepageUserSignInModel })
  @UseGuards(SmsVerificationGuard)
  @Post('in')
  async signIn(
    @Req() req: Request,
    @Res({ passthrough: true }) response: Response,
    @Body() param: HomepageUserSignInParam,
  ): Promise<HomepageUserSignInModel> {
    const mobile = PhoneNumberUtils.convertMobilePattern(param.countryCode, param.mobile).e164;
    const created = await this.tokenCommand.createToken(mobile, 'HOMEPAGE');
    if (E.isLeft(created)) {
      throw new UnauthorizedException(`param : ${JSON.stringify(param)} error : ${JSON.stringify(created.left)}`);
    }

    const updated = await this.smsVerificationService.updateStatus(param.id, 'VERIFIED');
    if (E.isLeft(updated)) {
      throw new UnauthorizedException(`param : ${JSON.stringify(param)} error : ${JSON.stringify(updated.left)}`);
    }

    response.cookie(COOKIE_ACCESS_TOKEN, created.right.accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
    });
    return HomepageUserSignInModel.from(created.right);
  }

  @ApiOperation({ summary: 'user logout', description: API_OPERATION_DESCRIPTION_WITH_BEARER })
  @ApiResponse({ status: HttpStatus.OK, type: DefaultResponseModel })
  @UseGuards(JwtAuthGuard)
  @Post('out')
  async signOut(@Req() req: Request, @Res({ passthrough: true }) response: Response): Promise<DefaultResponseModel> {
    const user = req.user as SEYEPayload;
    const updated = await this.tokenCommand.updateRevokeStatus(user);
    if (E.isLeft(updated)) {
      throw updated.left;
    }
    response.clearCookie(COOKIE_ACCESS_TOKEN);
    return DefaultResponseModel.success();
  }
}
