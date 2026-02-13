import { EventTranslateEntity, LanguageTypeOption } from '../../../schema';

export class EventTranslateDomain {
  private constructor(
    public eventId: number,
    public languageType: LanguageTypeOption,
    public name: string | undefined,
    public description: string | undefined,
    public image: string | undefined,
  ) {}

  static from(entity: EventTranslateEntity): EventTranslateDomain {
    return new EventTranslateDomain(
      entity.eventId,
      entity.languageType,
      entity.name ?? undefined,
      entity.description ?? undefined,
      entity.image ?? undefined,
    );
  }
}
