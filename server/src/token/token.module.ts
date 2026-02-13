import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TokenCommand } from './token.command';
import { TokenQuery } from './token.query';

@Module({
  imports: [JwtModule],
  providers: [TokenCommand, TokenQuery],
  exports: [TokenCommand, TokenQuery],
})
export class TokenModule {}
