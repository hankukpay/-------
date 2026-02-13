export type Locale = 'ko' | 'en' | 'ja' | 'zh';
export const isLocale = (value: string): value is Locale => {
    return ['ko', 'en', 'ja', 'zh'].includes(value as Locale);
}

export type PaletteGlobalText = {
    ko: string;
    en?: string;
    ja?: string;
    zh?: string;
}

export function getPaletteText(text: PaletteGlobalText | undefined, locale: Locale) {
    if (!text) {
        return '';
    }

    return text[locale] || text.en || text.ko || '';
}

export type PaletteGoogleMerchant = {
    id: string;
    hospitalId: string;
    scheduleId: string;
    merchantName: PaletteGlobalText;
    description: PaletteGlobalText;
    googleName: string;
    telNo: string;
    homepage: string;
    googleLink: string;
    addressKo: string;
    addressEn?: string;
    latitude: string;
    longitude: string;
    email?: string;
    requestedContent?: PaletteGlobalText;
    confirmedContent?: PaletteGlobalText;
    kakaoLink?: string;
    lineLink?: string;
    whatsAppLink?: string;
    wechatLink?: string;
}

export type PaletteGoogleCategory = {
    id: string;
    hospitalId: string;
    merchantId: string;
    name: PaletteGlobalText;
}

export type PaletteGoogleService = {
    id: string;
    hospitalId: string;
    merchantId: string;
    categoryId: string;
    name: PaletteGlobalText;
    description: PaletteGlobalText;
}

export type PaletteGoogleServiceFeed = {
    id: string,
    hospitalId: string,
    merchantId: string,
    category: PaletteGoogleCategory,
    name: PaletteGlobalText,
    description: PaletteGlobalText,
}
