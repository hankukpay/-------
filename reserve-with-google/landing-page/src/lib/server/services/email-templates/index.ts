import path from 'path';
import fs from 'fs/promises';
import Handlebars from 'handlebars';

// Booking Confirmed Email (new)
export type BookingConfirmedTemplateData = {
  locale: string;
  title: string;
  bookerName: string;
  heading: string;
  subheading: string;
  bookingDetailsTitle: string;
  merchantNameLabel: string;
  merchantName: string;
  dateLabel: string;
  date: string;
  timeLabel: string;
  time: string;
  calendarLink: string;
  mapLink: string;
  addToCalendarButton: string;
  viewLocationButton: string;
  quickContactTitle: string;
  bookerNameLabel: string;
  bookerEmailLabel: string;
  bookerContactLabel: string;
  selectedProductLabel: string;
  requestMessageLabel: string;
  bookerEmail: string;
  bookerContact?: string;
  selectedProduct?: string;
  requestMessage?: string;
  kakaoLink?: string;
  lineLink?: string;
  wechatLink?: string;
  whatsappLink?: string;
  kakaotalk: string;
  line: string;
  wechat: string;
  whatsapp: string;
  messageFromMerchantTitle: string;
  customMessageFromMerchant: string;
  merchantInfoTitle: string;
  phoneLabel: string;
  phone?: string;
  emailLabel: string;
  email?: string;
  homepageLabel: string;
  homepageUrl?: string;
  cancellationPolicy: string;
  footer: string;
}
const bookingConfirmedTemplateSource = await fs.readFile(
  path.join(process.cwd(), 'src/lib/server/services/email-templates/booking-confirmed.hbs'),
  'utf8',
);
export const bookingConfirmedTemplate = Handlebars.compile<BookingConfirmedTemplateData>(
  bookingConfirmedTemplateSource,
);

// Booking Request Email
export type BookingRequestTemplateData = {
  locale: string;
  title: string;
  heading: string;
  subheading: string;
  bookerName: string;
  bookingInfoTitle: string;
  merchantNameLabel: string;
  merchantName: string;
  dateLabel: string;
  date: string;
  timeLabel: string;
  time: string;
  bookerNameLabel: string;
  bookerEmailLabel: string;
  bookerContactLabel: string;
  selectedProductLabel: string;
  requestMessageLabel: string;
  bookerEmail: string;
  bookerContact?: string;
  selectedProduct?: string;
  requestMessage?: string;
  mapLink: string;
  viewLocationButton: string;
  quickContactTitle: string;
  kakaoLink?: string;
  lineLink?: string;
  wechatLink?: string;
  whatsappLink?: string;
  kakaotalk: string;
  line: string;
  wechat: string;
  whatsapp: string;
  messageFromMerchantTitle: string;
  messageFromMerchantContent: string;
  merchantInfoTitle: string;
  phoneLabel: string;
  phone?: string;
  emailLabel: string;
  email?: string;
  homepageLabel: string;
  homepageUrl?: string;
  footer: string;
}
const bookingRequestTemplateSource = await fs.readFile(
  path.join(process.cwd(), 'src/lib/server/services/email-templates/booking-request.hbs'),
  'utf8',
);
export const bookingRequestTemplate = Handlebars.compile<BookingRequestTemplateData>(
  bookingRequestTemplateSource,
);

export type AuthCodeTemplateData = {
  locale: string;
  title: string;
  heading: string;
  instruction: string;
  authCodeLabel: string;
  authCode: string;
  validityNoticePrefix: string;
  validityMinutes: string;
  validityNoticeUnit: string;
  validityNoticeSuffix: string;
  requestNew: string;
  ignoreIfNotRequested: string;
  footer: string;
}
const authCodeTemplateSource = await fs.readFile(
  path.join(process.cwd(), 'src/lib/server/services/email-templates/auth-code.hbs'),
  'utf8',
);
export const authCodeTemplate = Handlebars.compile<AuthCodeTemplateData>(
  authCodeTemplateSource,
);
