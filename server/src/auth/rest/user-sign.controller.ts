import { Body, Controller, HttpStatus, Post, Req, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import { UserSignInParam, UserSignUpParam } from './param/user-sign-up.param';
import * as E from 'fp-ts/Either';
import { DefaultResponseModel } from '../../common/default-response.model';
import { LocalAuthGuard } from '../guard/local-auth.guard';
import { UserSignInModel } from './model/user-sign.model';
import { JwtAuthGuard } from '../guard/jwt-auth.guard';
import { JwtRefreshAuthGuard } from '../guard/jwt-refesh-auth.guard';
import { Request, Response } from 'express';
import { UserDomain } from '../../user/domain/user.domain';
import { SEYEPayload } from '../../token/domain/token.domain';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UserCommand } from '../../user/user.command';
import { TokenCommand } from '../../token/token.command';
import { COOKIE_ACCESS_TOKEN, COOKIE_REFRESH_TOKEN } from '../../common/constants';

/**
 * 현재 사용하지 않음
 */
@ApiTags('sign')
@Controller('sign')
export class UserSignController {
  constructor(
    private readonly userCommand: UserCommand,
    private readonly tokenCommand: TokenCommand,
  ) {}

  @ApiOperation({ summary: 'user login' })
  @ApiResponse({ status: HttpStatus.OK, type: UserSignInModel })
  @UseGuards(LocalAuthGuard)
  @Post('in')
  async signIn(@Req() req: Request, @Res({ passthrough: true }) response: Response, @Body() param: UserSignInParam): Promise<UserSignInModel> {
    const user = req.user as UserDomain;
    const created = await this.tokenCommand.createToken(user.id, 'ADMIN');
    if (E.isLeft(created)) {
      throw new UnauthorizedException(`param : ${param.username} error : ${JSON.stringify(created.left)}`);
    }
    response.setHeader('Authorization', `${created.right.tokenType} ${created.right.accessToken}`);
    response.cookie(COOKIE_ACCESS_TOKEN, created.right.accessToken);
    response.cookie(COOKIE_REFRESH_TOKEN, created.right.refreshToken);
    return UserSignInModel.from(created.right);
  }

  @ApiOperation({ summary: 'user logout' })
  @ApiResponse({ status: HttpStatus.OK, type: DefaultResponseModel })
  @UseGuards(JwtAuthGuard)
  @Post('out')
  async signOut(@Req() req: Request, @Res({ passthrough: true }) response: Response): Promise<DefaultResponseModel> {
    const user = req.user as SEYEPayload;
    await this.tokenCommand.updateRevokeStatus(user);
    response.clearCookie(COOKIE_ACCESS_TOKEN);
    response.clearCookie(COOKIE_REFRESH_TOKEN);
    return DefaultResponseModel.success();
  }

  @ApiOperation({ summary: 'user refresh access token' })
  @ApiResponse({ status: HttpStatus.OK, type: UserSignInModel })
  @UseGuards(JwtRefreshAuthGuard)
  @Post('refresh')
  async signRefresh(@Req() req: Request, @Res({ passthrough: true }) response: Response): Promise<UserSignInModel> {
    const user = req.user as SEYEPayload;
    const refreshToken = req.cookies.refresh_token;
    const valid = this.tokenCommand.refreshToken(user);
    response.cookie(COOKIE_ACCESS_TOKEN, valid.accessToken);
    response.cookie(COOKIE_REFRESH_TOKEN, refreshToken);
    return UserSignInModel.fromRefresh(valid, refreshToken);
  }

  @ApiOperation({ summary: 'user join' })
  @ApiResponse({ status: HttpStatus.OK, type: DefaultResponseModel })
  @UseGuards(JwtAuthGuard)
  @Post('up')
  async signUp(@Body() param: UserSignUpParam): Promise<DefaultResponseModel> {
    const join = await this.userCommand.createUser(param);
    if (E.isLeft(join)) {
      throw join.left;
    }
    return DefaultResponseModel.success();
  }
}
