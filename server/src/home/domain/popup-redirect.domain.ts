import { PopupRedirectEntity } from '../../schema';

export class PopupRedirectDomain {
  constructor(
    public id: number,
    public uniqueKey: string,
    public redirectUrl: string,
    public endDate: Date,
    public imageUrls: Record<string, string> | null,
    public createdAt: Date | null,
  ) {}

  static from(entity: PopupRedirectEntity): PopupRedirectDomain {
    return new PopupRedirectDomain(entity.id, entity.uniqueKey, entity.redirectUrl, entity.endDate, entity.imageUrls, entity.createdAt);
  }
}
