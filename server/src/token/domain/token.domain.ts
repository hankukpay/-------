import { ZonedDateTimeEntity } from '../../common/date-time.utils';
import { SEYETokenSubjectTypeEnum, TokenEntity, TokenStatusTypeEnum } from '../../schema';

export class TokenDomain {
  constructor(
    public subjectType: SEYETokenSubjectTypeEnum,
    public userId: string,
    public status: TokenStatusTypeEnum,
    public jti: string,
    public hashedRefreshToken: string,
    public issuedAt: ZonedDateTimeEntity,
    public expiresAt: ZonedDateTimeEntity,
  ) {}

  static from(entity: TokenEntity): TokenDomain {
    return new TokenDomain(
      entity.subjectType,
      entity.userId,
      entity.status,
      entity.jti,
      entity.hashedRefreshToken,
      ZonedDateTimeEntity.fromNative(entity.issuedAt),
      ZonedDateTimeEntity.fromNative(entity.expiresAt),
    );
  }
}

export interface SEYEPayload {
  jti: string;
  sub: string; // user id
  subjectType: SEYETokenSubjectTypeEnum;
}

export class SEYETokenDomain {
  constructor(
    public tokenType: string,
    public accessToken: string,
    public refreshToken: string,
  ) {}

  static from(args: { tokenType: string; accessToken: string; refreshToken: string }) {
    return new SEYETokenDomain(args.tokenType, args.accessToken, args.refreshToken);
  }
}

export class SEYERefreshTokenDomain {
  constructor(
    public tokenType: string,
    public accessToken: string,
  ) {}

  static from(args: { tokenType: string; accessToken: string }) {
    return new SEYERefreshTokenDomain(args.tokenType, args.accessToken);
  }
}
