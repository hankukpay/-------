import { LanguageTypeEnum, LanguageTypeOption } from '../../../schema';
import { EventDomain } from '../../event/domain/event.domain';
import { EventTranslateDomain } from '../../translate/domain/event-translate.domain';
import { ApiProperty } from '@nestjs/swagger';

export class EventModel {
  @ApiProperty({ type: Number, description: 'ID' })
  id: number;

  @ApiProperty({ type: () => EventTranslateModel, isArray: true, description: 'TRANSLATIONS' })
  translations: EventTranslateModel[];

  private constructor(id: number, translations: EventTranslateModel[]) {
    this.id = id;
    this.translations = translations;
  }

  static from(domain: EventDomain) {
    return new EventModel(
      domain.id,
      domain.translations.map((e) => EventTranslateModel.from(e)),
    );
  }
}

export class EventTranslateModel {
  @ApiProperty({ type: String, enum: LanguageTypeEnum.enumValues, description: 'language' })
  languageType: LanguageTypeOption;

  @ApiProperty({ type: String, description: '명', nullable: true })
  name: string | undefined;

  @ApiProperty({ type: String, description: '설명', nullable: true })
  description: string | undefined;

  @ApiProperty({ type: String, description: '이미지 URL', nullable: true })
  image: string | undefined;

  private constructor(languageType: LanguageTypeOption, name: string | undefined, description: string | undefined, image: string | undefined) {
    this.languageType = languageType;
    this.name = name;
    this.description = description;
    this.image = image;
  }

  static from(domain: EventTranslateDomain): EventTranslateModel {
    return new EventTranslateModel(domain.languageType, domain.name, domain.description, domain.image);
  }
}
