import {getTranslations} from 'next-intl/server';
import {sendBookingRequestEmail} from '@/lib/server/services/send-email';
import {
    buildBookingRequestEmailContentByPalette
} from '@/lib/server/services/compose-booking-request-email';
import {Locale, PaletteGoogleMerchant} from "@/lib/server/actions/type";

export async function sendBookingRequestNotificationByPalette({
                                                         merchant,
                                                         email,
                                                         name,
                                                         contact,
                                                         date,
                                                         time,
                                                         selectedProduct,
                                                         requestMessage,
                                                         locale,
                                                     }: {
    merchant: PaletteGoogleMerchant;
    email: string;
    name: string;
    contact?: string;
    date: string;
    time: string;
    selectedProduct?: string;
    requestMessage?: string;
    locale: Locale;
}) {
    const t = await getTranslations({ locale, namespace: 'make_appointment' });

    try {
        const { subject, data } = await buildBookingRequestEmailContentByPalette({
            locale,
            merchant,
            name,
            email,
            contact,
            date,
            time,
            selectedProduct,
            requestMessage,
        });

        await sendBookingRequestEmail({
            to: email,
            cc: merchant.email ? merchant.email : undefined,
            replyTo: merchant.email ? merchant.email : undefined,
            subject,
            data,
        });
    } catch (e) {
        console.error('Failed to send booking request email:', e);
        throw new Error(t('error_failed_to_send_confirmation_email'));
    }
}
