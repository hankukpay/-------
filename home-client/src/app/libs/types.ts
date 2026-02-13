type EventTranslation = {
  languageType: string;
  name: string;
  description: string;
  image?: string;
};

type EventModel = {
  id: number;
  code: string;
  seq: number;
  translations: EventTranslation[];
  products: ProductSummaryModel[];
};

type ProductTranslationModel = {
  name: string;
  description: string;
  languageType: string;
};

type ProductModel = {
  id: number;
  seq: number;
  amount?: number;
  isEventActive: boolean;
  eventStartAt?: string;
  eventEndAt?: string;
  originAmount?: number; // 이벤트가 true 일때 존재
  translations: ProductTranslationModel[];
  code?: string;
};

type ProductSummaryModel = {
  id: number;
  seq: number;
  amount?: number;
  isEventActive: boolean;
  eventStartAt?: string;
  eventEndAt?: string;
  originAmount?: number;
};

type MainCategoryTranslationModel = {
  name: string;
  languageType: string;
};

type MainCategoryModel = {
  id: number;
  seq: number;
  translations: MainCategoryTranslationModel[];
};

type SubCategoryTranslationModel = {
  name: string;
  description: string;
  languageType: string;
};

type SubCategoryModel = {
  id: number;
  code: string;
  seq: number;
  translations: SubCategoryTranslationModel[];
};

type SubCategoryProductsModel = {
  id: number;
  code: string;
  seq: number;
  translations: SubCategoryTranslationModel[];
  eventProducts: ProductSummaryModel[];
};

type VerificationModel = {
  countryCode: string;
  mobile: string;
  id: string;
  status: 'SENT' | 'SUCCESS' | 'FAIL';
};

type ScheduleTagModel = {
  tagId: string;
  name: string;
  subtypes: string[];
};

type ScheduleModel = {
  id: string;
  name: string;
};

type ScheduleADaySlotModel = {
  date: string; // 'yyyy-MM-dd' format
  slotIntervalsMinutes: number;
};

type ScheduleADaySlotDetailModel = {
  date: string;
  slotIntervalsMinutes: number;
  availableSlots: string[]; // 'HH:mm' format
  occupiedSlots: string[]; // 'HH:mm' format
};

type DoctorProfileModel = {
  id: number;
  director: boolean;
  name: string;
  position?: string;
  career?: string;
  imageWeb: string;
  imageMobile: string;
};

type AppointmentModel = {
  appointmentId: string;
  scheduleId: string,
  name: string;
  countryCode: string;
  mobile: string;
  email: string;
  date: string;
  time: string;
  requestDetails: string | undefined;
  referralCode: string | undefined;
  sourceURL: string | undefined;
  userAgent: string | undefined;
  referer: string | undefined;
  ip: string | undefined;
  host: string | undefined;
  products: ProductModel[];
};

type updateAppointmentModel = {
  languageType: string;
  appointmentId: string;
  date: string;
  time: string;
  products: ProductModel[];
  requestDetails?: string;
  host?: string;
};

// 팝업 이미지 URL 타입 정의
type PopupImageUrls = {
  en: string;
  ja: string;
  ko: string;
  zh: string;
};

// 팝업 리다이렉트 모델 타입 정의
type PopupRedirectModel = {
  id: number;
  uniqueKey: string;
  redirectUrl: string;
  endDate?: string;
  imageUrls: PopupImageUrls;
};

type ScheduleLocalDateModel = {
  scheduleId: string;
  date: string; // yyyy-MM-dd format
  enabled: boolean;
};

type ScheduleLocalDateTimeModel = {
  scheduleId: string;
  dateTime: string; // yyyy-MM-ddTHH:mm:ss format
  enabled: boolean;
};
