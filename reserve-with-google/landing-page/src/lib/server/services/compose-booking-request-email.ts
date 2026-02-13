import {getTranslations} from 'next-intl/server';
import {BookingRequestTemplateData} from './email-templates';
import {toLineLink, toWhatsAppLink} from '@/lib/utils/sns-links';
import {getPaletteText, Locale, PaletteGoogleMerchant} from "@/lib/server/actions/type";

export async function buildBookingRequestEmailContentByPalette({
                                                                   locale,
                                                                   merchant,
                                                                   name,
                                                                   email,
                                                                   contact,
                                                                   date,
                                                                   time,
                                                                   selectedProduct,
                                                                   requestMessage,
                                                               }: {
    locale: Locale;
    merchant: PaletteGoogleMerchant;
    name: string;
    email: string;
    contact?: string;
    date: string;
    time: string;
    selectedProduct?: string;
    requestMessage?: string;
}): Promise<{ subject: string; data: BookingRequestTemplateData }> {
    const tr = await getTranslations({locale, namespace: 'booking_request_email'});

    const merchantName = getPaletteText(merchant.merchantName, locale);
    const defaultMessage = tr('message_from_merchant_content');
    const requestedMessage = getPaletteText(merchant.requestedContent, locale);
    const messageFromMerchantContent = requestedMessage.trim() ? requestedMessage : defaultMessage;
    const subject = `${tr('title')} - ${merchantName} - ${date} ${time}`;

    const data: BookingRequestTemplateData = {
        locale,
        title: tr('title'),
        heading: tr('heading'),
        subheading: tr('subheading'),
        bookerName: name,
        bookingInfoTitle: tr('booking_info_title'),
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
        bookerEmail: email,
        bookerContact: contact,
        selectedProduct,
        requestMessage: requestMessage?.trim(),
        mapLink: merchant.googleLink ?? '#',
        viewLocationButton: tr('view_location_button'),
        quickContactTitle: tr('quick_contact_title'),
        kakaoLink: merchant.kakaoLink ?? undefined,
        lineLink: toLineLink(merchant.lineLink),
        wechatLink: merchant.wechatLink ?? undefined,
        whatsappLink: toWhatsAppLink(merchant.whatsAppLink),
        kakaotalk: tr('kakaotalk'),
        line: tr('line'),
        wechat: tr('wechat'),
        whatsapp: tr('whatsapp'),
        messageFromMerchantTitle: tr('message_from_merchant_title'),
        messageFromMerchantContent,
        merchantInfoTitle: tr('merchant_info_title'),
        phoneLabel: tr('phone_label'),
        phone: merchant.telNo ?? undefined,
        emailLabel: tr('email_label'),
        email: merchant.email ?? undefined,
        homepageLabel: tr('homepage_label'),
        homepageUrl: merchant.homepage ?? undefined,
        footer: tr('footer'),
    };

    return {subject, data};
}
