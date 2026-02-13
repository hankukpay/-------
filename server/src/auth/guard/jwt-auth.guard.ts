import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard, PassportStrategy } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '../../common/custom-decorator';
import { Reflector } from '@nestjs/core';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { SEYEPayload } from '../../token/domain/token.domain';
import { COOKIE_ACCESS_TOKEN } from '../../common/constants';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    // const httpContext = context.switchToHttp(); // HttpArgumentsHost 얻기
    // const request = httpContext.getRequest(); // request 객체 얻기
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()]);
    if (isPublic) {
      return true;
    }
    return super.canActivate(context);
  }
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: any) => {
          let token = null;
          if (req && req.cookies) {
            token = req.cookies[COOKIE_ACCESS_TOKEN];
          }
          return token;
        },
      ]),
      ignoreExpiration: false,
      algorithms: ['HS256'],
      secretOrKey: configService.get('ACCESS_TOKEN_SECRET'),
    });
  }

  // noinspection JSUnusedGlobalSymbols
  async validate(payload: SEYEPayload): Promise<SEYEPayload> {
    return payload;
  }
}
