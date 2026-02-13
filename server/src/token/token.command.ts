import { Inject, Injectable } from '@nestjs/common';
import { SEYEPayload, SEYERefreshTokenDomain, SEYETokenDomain } from './domain/token.domain';
import * as E from 'fp-ts/Either';
import { ErrTokenCreate, ErrTokenNotFound, ErrTokenUpdate } from './token.error';
import { NewTokenEntity, SEYETokenSubjectTypeEnum, TokenTable } from '../schema';
import { and, eq } from 'drizzle-orm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { DB, SEYE_DB } from '../database/database.module';
import { jwtDecode, JwtPayload } from 'jwt-decode';
import { ZonedDateTimeEntity } from '../common/date-time.utils';
import * as O from 'fp-ts/Option';
import { v4 as uuidv4 } from 'uuid';
import * as assert from 'node:assert';
import { HashUtils } from '../common/hash.utils';

@Injectable()
export class TokenCommand {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @Inject(SEYE_DB)
    private readonly db: DB,
  ) {}

  async createToken(userId: string, subjectType: SEYETokenSubjectTypeEnum): Promise<E.Either<ErrTokenCreate, SEYETokenDomain>> {
    const payload = this.getPayload(userId, subjectType);
    const accessToken = this.signAccessToken(payload);
    const refreshToken = this.signRefreshToken(payload);
    const decoded = jwtDecode<JwtPayload>(refreshToken);
    assert(decoded.iat, 'refresh.iat');
    assert(decoded.exp, 'refresh.exp');

    const hashedRefreshToken = await HashUtils.hashString(refreshToken);
    if (E.isLeft(hashedRefreshToken)) {
      return E.left(new ErrTokenCreate(hashedRefreshToken.left.message));
    }
    const inserted = await this.insertItem({
      jti: payload.jti,
      subjectType: payload.subjectType,
      status: 'ACTIVE',
      userId: payload.sub,
      hashedRefreshToken: hashedRefreshToken.right, // todo hash
      issuedAt: ZonedDateTimeEntity.fromUTCEpochSecond(decoded.iat),
      expiresAt: ZonedDateTimeEntity.fromUTCEpochSecond(decoded.exp),
    });
    if (E.isLeft(inserted)) {
      return E.left(inserted.left);
    }
    return E.right(
      SEYETokenDomain.from({
        tokenType: 'Bearer',
        accessToken: accessToken,
        refreshToken: refreshToken,
      }),
    );
  }

  refreshToken(payload: SEYEPayload): SEYERefreshTokenDomain {
    const accessToken = this.signAccessToken({
      jti: payload.jti,
      subjectType: payload.subjectType,
      sub: payload.sub,
    });
    return SEYERefreshTokenDomain.from({
      tokenType: 'Bearer',
      accessToken: accessToken,
    });
  }

  async insertItem(entity: NewTokenEntity): Promise<E.Either<ErrTokenCreate, string>> {
    try {
      const queryResult = await this.db.insert(TokenTable).values(entity).returning({ insertedId: TokenTable.jti });
      const inserted = O.fromNullable(queryResult[0]);
      if (O.isNone(inserted)) {
        return E.left(new ErrTokenCreate(JSON.stringify(entity)));
      }
      return E.right(inserted.value.insertedId);
    } catch (e) {
      if (e instanceof Error) {
        return E.left(new ErrTokenCreate(e.message));
      }
      return E.left(new ErrTokenCreate('unknown error'));
    }
  }

  private signAccessToken(payload: SEYEPayload): string {
    switch (payload.subjectType) {
      case 'ADMIN': {
        const secret = this.configService.get('ACCESS_TOKEN_SECRET');
        const expireSecond = this.configService.get('ACCESS_TOKEN_EXPIRE_SECOND');
        return this.jwtService.sign(payload, { secret: secret, expiresIn: `${expireSecond}s` });
      }
      case 'HOMEPAGE': {
        const secret = this.configService.get('ACCESS_TOKEN_SECRET');
        const expireNum = this.configService.get('ACCESS_HOMEPAGE_TOKEN_EXPIRE_DAY');
        return this.jwtService.sign(payload, { secret: secret, expiresIn: `${expireNum}d` });
      }
      default:
        throw new Error(`unknown subjectType: ${payload.subjectType}`);
    }
  }

  private signRefreshToken(payload: SEYEPayload): string {
    switch (payload.subjectType) {
      case 'ADMIN': {
        const secret = this.configService.get('REFRESH_TOKEN_SECRET');
        const expireSecond = this.configService.get('REFRESH_TOKEN_EXPIRE_DAY');
        return this.jwtService.sign(payload, { secret: secret, expiresIn: `${expireSecond} days` });
      }
      case 'HOMEPAGE': {
        // homepage refresh token is not used
        const secret = this.configService.get('REFRESH_TOKEN_SECRET');
        const expireNum = this.configService.get('ACCESS_HOMEPAGE_TOKEN_EXPIRE_DAY');
        return this.jwtService.sign(payload, { secret: secret, expiresIn: `${expireNum}d` });
      }
      default:
        throw new Error(`unknown subjectType: ${payload.subjectType}`);
    }
  }

  private getPayload(userId: string, subjectType: SEYETokenSubjectTypeEnum): SEYEPayload {
    return {
      jti: uuidv4(),
      sub: userId,
      subjectType: subjectType,
    };
  }

  async updateRevokeStatus(payload: SEYEPayload, hashedRefreshToken?: string): Promise<E.Either<ErrTokenUpdate | ErrTokenNotFound, string>> {
    try {
      const queryResult = await this.db
        .update(TokenTable)
        .set({ status: 'REVOKE' })
        .where(
          and(
            eq(TokenTable.userId, payload.sub),
            eq(TokenTable.status, 'ACTIVE'),
            eq(TokenTable.jti, payload.jti),
            eq(TokenTable.subjectType, payload.subjectType),
            hashedRefreshToken ? eq(TokenTable.hashedRefreshToken, hashedRefreshToken) : undefined,
          ),
        )
        .returning({ updatedId: TokenTable.jti });
      if (queryResult.length === 0) {
        return E.left(new ErrTokenNotFound(JSON.stringify(payload.jti)));
      }
      return E.right(payload.jti);
    } catch (e) {
      return E.left(new ErrTokenUpdate(JSON.stringify(payload)));
    }
  }
}
