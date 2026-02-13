import { Module } from '@nestjs/common';
import { UserCommand } from './user.command';
import { UserQuery } from './user.query';

@Module({
  providers: [UserCommand, UserQuery],
  exports: [UserCommand, UserQuery],
})
export class UserModule {}
