import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard, PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { UserDomain } from '../../user/domain/user.domain';
import { UserQuery } from '../../user/user.query';
import * as E from 'fp-ts/Either';

@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {}

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly userQuery: UserQuery) {
    super({
      passReqToCallback: true,
    });
  }

  async validate(request: Request, username: string, password: string): Promise<UserDomain> {
    const user = await this.userQuery.getByEmail(username);
    // todo compare with hash
    if (E.isRight(user) && user.right.password === password) {
      return user.right;
    }
    throw new UnauthorizedException();
  }
}
