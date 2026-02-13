import { SEYERefreshTokenDomain, SEYETokenDomain } from '../../../token/domain/token.domain';
import { jwtDecode, JwtPayload } from 'jwt-decode';
import { ApiProperty } from '@nestjs/swagger';
import * as assert from 'node:assert';

export class UserSignInModel {
  @ApiProperty({ type: String, description: '토큰 구분' })
  tokenType: string;

  @ApiProperty({ type: String, description: 'accessToken' })
  accessToken: string;

  @ApiProperty({ type: Number, description: 'accessTokenExpires' })
  accessTokenExpires: number;

  @ApiProperty({ type: String, description: 'refreshToken' })
  refreshToken: string;

  @ApiProperty({ type: Number, description: 'refreshTokenExpires' })
  refreshTokenExpires: number;

  constructor(tokenType: string, accessToken: string, accessTokenExpires: number, refreshToken: string, refreshTokenExpires: number) {
    this.tokenType = tokenType;
    this.accessToken = accessToken;
    this.accessTokenExpires = accessTokenExpires;
    this.refreshToken = refreshToken;
    this.refreshTokenExpires = refreshTokenExpires;
  }

  static from(domain: SEYETokenDomain) {
    const access = jwtDecode<JwtPayload>(domain.accessToken);
    const refresh = jwtDecode<JwtPayload>(domain.refreshToken);
    assert(access.exp, 'access.exp');
    assert(refresh.exp, 'refresh.exp');
    return new UserSignInModel(domain.tokenType, domain.accessToken, access.exp, domain.refreshToken, refresh.exp);
  }

  static fromRefresh(domain: SEYERefreshTokenDomain, refreshToken: string) {
    const access = jwtDecode<JwtPayload>(domain.accessToken);
    const refresh = jwtDecode<JwtPayload>(refreshToken);
    assert(access.exp, 'access.exp');
    assert(refresh.exp, 'refresh.exp');
    return new UserSignInModel(domain.tokenType, domain.accessToken, access.exp, refreshToken, refresh.exp);
  }
}

export class HomepageUserSignInModel {
  @ApiProperty({ type: String, description: '토큰 구분' })
  tokenType: string;

  @ApiProperty({ type: String, description: 'accessToken' })
  accessToken: string;

  @ApiProperty({ type: Number, description: 'accessTokenExpires' })
  accessTokenExpires: number;

  constructor(tokenType: string, accessToken: string, accessTokenExpires: number) {
    this.tokenType = tokenType;
    this.accessToken = accessToken;
    this.accessTokenExpires = accessTokenExpires;
  }

  static from(domain: SEYETokenDomain): HomepageUserSignInModel {
    const access = jwtDecode<JwtPayload>(domain.accessToken);
    const refresh = jwtDecode<JwtPayload>(domain.refreshToken);
    assert(access.exp, 'access.exp');
    assert(refresh.exp, 'refresh.exp');
    return new HomepageUserSignInModel(domain.tokenType, domain.accessToken, access.exp);
  }
}
