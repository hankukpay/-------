import { ZonedDateTimeEntity } from '../../common/date-time.utils';
import { UserEntity } from '../../schema';

export class UserDomain {
  constructor(
    public id: string,
    public name: string,
    public email: string,
    public password: string,
    public role: string[],
    public updatedAt: ZonedDateTimeEntity | undefined,
    public createdAt: ZonedDateTimeEntity,
  ) {}

  static from(entity: UserEntity): UserDomain {
    return new UserDomain(
      entity.id.toString(),
      entity.name,
      entity.email,
      entity.password,
      entity.role,
      entity.updatedAt ? ZonedDateTimeEntity.fromNative(entity.updatedAt) : undefined,
      ZonedDateTimeEntity.fromNative(entity.createdAt),
    );
  }
}
