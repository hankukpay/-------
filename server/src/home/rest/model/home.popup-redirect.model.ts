import { ApiProperty } from '@nestjs/swagger';
import { PopupRedirectDomain } from '../../domain/popup-redirect.domain';

export class PopupRedirectModel {
  @ApiProperty({ type: Number, description: 'Popup redirect ID' })
  id: number;

  @ApiProperty({ type: String, description: 'Unique key for the popup redirect' })
  uniqueKey: string;

  @ApiProperty({ type: String, description: 'Redirect URL' })
  redirectUrl: string;

  @ApiProperty({ type: String, format: 'date', description: 'Expiration date' })
  endDate: string;

  @ApiProperty({ 
    type: 'object',
    additionalProperties: { type: 'string' },
    description: 'Image URLs by language code', 
    required: false, 
    nullable: true,
    example: {
      en: 'https://assets.seyeclinic.com/popup/2025-03/mar-event-en.png',
      ja: 'https://assets.seyeclinic.com/popup/2025-03/mar-event-ja.png',
      ko: 'https://assets.seyeclinic.com/popup/2025-03/mar-event-ko.png',
      zh: 'https://assets.seyeclinic.com/popup/2025-03/mar-event-zh.png'
    }
  })
  imageUrls: Record<string, string> | null;

  constructor(id: number, uniqueKey: string, redirectUrl: string, endDate: string, imageUrls: Record<string, string> | null) {
    this.id = id;
    this.uniqueKey = uniqueKey;
    this.redirectUrl = redirectUrl;
    this.endDate = endDate;
    this.imageUrls = imageUrls;
  }

  static from(domain: PopupRedirectDomain): PopupRedirectModel {
    return new PopupRedirectModel(domain.id, domain.uniqueKey, domain.redirectUrl, domain.endDate.toISOString().split('T')[0], domain.imageUrls);
  }
}

export class PopupRedirectsResponseModel {
  @ApiProperty({ type: [PopupRedirectModel], description: 'List of popup redirects' })
  popupRedirects: PopupRedirectModel[];

  constructor(popupRedirects: PopupRedirectModel[]) {
    this.popupRedirects = popupRedirects;
  }

  static from(domains: PopupRedirectDomain[]): PopupRedirectsResponseModel {
    return new PopupRedirectsResponseModel(domains.map((domain) => PopupRedirectModel.from(domain)));
  }
}
