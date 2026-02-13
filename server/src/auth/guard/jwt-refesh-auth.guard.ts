import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard, PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { SEYEPayload } from '../../token/domain/token.domain';
import * as _ from 'lodash';
import * as E from 'fp-ts/Either';
import { ZonedDateTimeEntity } from '../../common/date-time.utils';
import { TokenQuery } from '../../token/token.query';
import { TokenCommand } from '../../token/token.command';
import { HashUtils } from '../../common/hash.utils';

@Injectable()
export class JwtRefreshAuthGuard extends AuthGuard('jwt-refresh') {}

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(
    private readonly configService: ConfigService,
    private readonly tokenQuery: TokenQuery,
    private readonly tokenCommand: TokenCommand,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => {
          return req?.cookies?.refresh_token ?? undefined;
        },
      ]),
      ignoreExpiration: false,
      algorithms: ['HS256'],
      secretOrKey: configService.get('REFRESH_TOKEN_SECRET'),
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: SEYEPayload): Promise<SEYEPayload> {
    const refreshToken = req?.cookies?.refresh_token ?? undefined;
    if (_.isNil(refreshToken)) {
      throw new UnauthorizedException();
    }
    const isValidToken = await this.tokenQuery.getValidByPayload(payload);
    if (E.isLeft(isValidToken)) {
      throw new UnauthorizedException();
    }

    const isEquals = await HashUtils.compareHash(refreshToken, isValidToken.right.hashedRefreshToken);
    if (E.isLeft(isEquals)) {
      throw new UnauthorizedException();
    }

    if (isEquals.right === false) {
      throw new UnauthorizedException();
    }

    if (!isValidToken.right.expiresAt.isAfter(ZonedDateTimeEntity.utcNow())) {
      await this.tokenCommand.updateRevokeStatus(payload, refreshToken);
      throw new UnauthorizedException();
    }
    return payload;
  }
}
