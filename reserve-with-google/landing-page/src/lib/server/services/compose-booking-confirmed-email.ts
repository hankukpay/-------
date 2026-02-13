import {getTranslations} from 'next-intl/server';
import {SENDER_EMAIL_ADDRESS} from '@/lib/constants';
import {BookingConfirmedTemplateData} from './email-templates';
import {toLineLink, toWhatsAppLink} from '@/lib/utils/sns-links';
import {getPaletteText, Locale, PaletteGoogleMerchant} from "@/lib/server/actions/type";

function pad(n: number): string { return n < 10 ? `0${n}` : String(n); }

function toLocalDateTimeStamp(date: string, time: string): string {
  // date: yyyy-mm-dd, time: HH:mm or HH:mm:ss -> YYYYMMDDTHHMMSS
  const [y, m, d] = date.split('-').map((v) => parseInt(v, 10));
  const [hh, mm, ssRaw] = time.split(':');
  const ss = ssRaw ? parseInt(ssRaw, 10) : 0;
  return `${y}${pad(m)}${pad(d)}T${pad(parseInt(hh, 10))}${pad(parseInt(mm, 10))}${pad(ss)}`;
}

function addMinutes(date: string, time: string, minutes: number): string {
  const [y, m, d] = date.split('-').map((v) => parseInt(v, 10));
  const [hh, mm, ssRaw] = time.split(':');
  const ss = ssRaw ? parseInt(ssRaw, 10) : 0;
  const dt = new Date(y, (m - 1), d, parseInt(hh, 10), parseInt(mm, 10), ss);
  dt.setMinutes(dt.getMinutes() + minutes);
  return `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(dt.getHours())}${pad(dt.getMinutes())}${pad(dt.getSeconds())}`;
}

function fixedTimezone(): string {
  return 'Asia/Seoul';
}

function buildGoogleCalendarLink({
  title,
  description,
  location,
  date,
  time,
  timezone,
  durationMinutes = 60,
}: {
  title: string;
  description?: string;
  location?: string;
  date: string;
  time: string;
  timezone: string;
  durationMinutes?: number;
}): string {
  const start = toLocalDateTimeStamp(date, time);
  const end = addMinutes(date, time, durationMinutes);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${start}/${end}`,
    ctz: timezone,
  });
  if (description) params.set('details', description);
  if (location) params.set('location', location);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export async function buildBookingConfirmedEmailContentByPalette({
                                                            locale,
                                                            merchant,
                                                            name,
                                                            date,
                                                            time,
                                                            attendeeEmail,
                                                            contact,
                                                            treatments,
                                                            requestMessage,
                                                        }: {
    locale: Locale;
    merchant: PaletteGoogleMerchant;
    name: string;
    date: string;
    time: string;
    attendeeEmail: string;
    treatments?: string[];
    contact?: string;
    requestMessage?: string;
}): Promise<{ subject: string; data: BookingConfirmedTemplateData; ics: { filename: string; content: string } }> {
    const tr = await getTranslations({ locale, namespace: 'booking_confirmed_email' });
    const merchantName = merchant.merchantName[locale] || merchant.merchantName['en'] || merchant.merchantName['ko'] || '';
    const merchantAddress = locale === 'ko' ? merchant.addressKo : merchant.addressEn || merchant.addressKo || '';

    const firstService = (treatments && treatments.length > 0) ? treatments[0] : undefined;
    const selectedProduct = (treatments && treatments.length > 0) ? treatments.join(', ') : undefined;
    const serviceSuffix = firstService ? ` - ${firstService}` : '';
    const subjectEventTitle = `${merchantName} - ${date} ${time} - ${name}${serviceSuffix}`;
    const calendarEventTitle = `${merchantName} - ${name}${serviceSuffix}`;
    const subject = `${tr('title')} - ${subjectEventTitle}`;
    const defaultMessage = tr('message_from_merchant_content');
    const confirmedMessage = getPaletteText(merchant.confirmedContent, locale);
    const hospitalMessage = confirmedMessage.trim() ? confirmedMessage : defaultMessage;

    const tz = fixedTimezone();
    const calendarLink = buildGoogleCalendarLink({
        title: calendarEventTitle,
        description: hospitalMessage,
        location: merchantAddress ?? undefined,
        date,
        time,
        timezone: tz,
        durationMinutes: 60,
    });

    const data: BookingConfirmedTemplateData = {
        locale,
        title: tr('title'),
        bookerName: name,
        heading: tr('heading'),
        subheading: tr('subheading'),
        bookingDetailsTitle: tr('booking_details_title'),
        merchantNameLabel: tr('merchant_name_label'),
        merchantName,
        dateLabel: tr('date_label'),
        date,
        timeLabel: tr('time_label'),
        time,
        bookerNameLabel: tr('booker_name_label'),
        bookerEmailLabel: tr('booker_email_label'),
        bookerContactLabel: tr('booker_contact_label'),
        selectedProductLabel: tr('selected_product_label'),
        requestMessageLabel: tr('request_message_label'),
        bookerEmail: attendeeEmail,
        bookerContact: contact,
        selectedProduct,
        requestMessage: requestMessage?.trim(),
        calendarLink,
        mapLink: merchant.googleLink ?? '#',
        addToCalendarButton: tr('add_to_calendar_button'),
        viewLocationButton: tr('view_location_button'),
        quickContactTitle: tr('quick_contact_title'),
        kakaoLink: merchant.kakaoLink?? undefined,
        lineLink: toLineLink(merchant.lineLink),
        wechatLink: merchant.wechatLink?? undefined,
        whatsappLink: toWhatsAppLink(merchant.whatsAppLink),
        kakaotalk: tr('kakaotalk'),
        line: tr('line'),
        wechat: tr('wechat'),
        whatsapp: tr('whatsapp'),
        messageFromMerchantTitle: tr('message_from_merchant_title'),
        customMessageFromMerchant: hospitalMessage,
        merchantInfoTitle: tr('merchant_info_title'),
        phoneLabel: tr('phone_label'),
        phone: merchant.telNo ?? undefined,
        emailLabel: tr('email_label'),
        email: merchant.email ?? undefined,
        homepageLabel: tr('homepage_label'),
        homepageUrl: merchant.homepage ?? undefined,
        cancellationPolicy: tr('cancellation_policy'),
        footer: tr('footer'),
    };

    // Build ICS content (text/calendar) with Asia/Seoul timezone
    function dtStampUTC(): string {
        const now = new Date();
        return `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;
    }

    const uid = `${date}-${time}-${merchantName.replace(/\s+/g, '-')}`.toLowerCase() + '@medipass.me';
    const dtStart = toLocalDateTimeStamp(date, time);
    const dtEnd = addMinutes(date, time, 60);

    const organizerEmail = merchant.email ?? SENDER_EMAIL_ADDRESS;
    const icsLines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//medipass//booking-confirmed//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VTIMEZONE',
        'TZID:Asia/Seoul',
        'X-LIC-LOCATION:Asia/Seoul',
        'BEGIN:STANDARD',
        'TZOFFSETFROM:+0900',
        'TZOFFSETTO:+0900',
        'TZNAME:KST',
        'DTSTART:19700101T000000',
        'END:STANDARD',
        'END:VTIMEZONE',
        'BEGIN:VEVENT',
        `UID:${uid}`,
        `DTSTAMP:${dtStampUTC()}`,
        `DTSTART;TZID=Asia/Seoul:${dtStart}`,
        `DTEND;TZID=Asia/Seoul:${dtEnd}`,
        `SUMMARY:${calendarEventTitle}`,
        `DESCRIPTION:${hospitalMessage.replace(/\n/g, '\\n')}`,
        `ORGANIZER;CN=${merchantName}:mailto:${organizerEmail}`,
        `ATTENDEE;CN=${name};ROLE=REQ-PARTICIPANT;PARTSTAT=ACCEPTED;RSVP=FALSE:mailto:${attendeeEmail}`,
        'SEQUENCE:0',
        'STATUS:CONFIRMED',
        'TRANSP:OPAQUE',
        merchantAddress ? `LOCATION:${merchantAddress}` : undefined,
        'END:VEVENT',
        'END:VCALENDAR',
    ].filter(Boolean).join('\r\n');

    return { subject, data, ics: { filename: 'booking.ics', content: icsLines } };
}
