import {getMerchantFromPalette} from '@/lib/server/actions/get-merchant';
import {notFound} from 'next/navigation';
import React from 'react';
import {ContactClient} from './ContactClient';
import {isLocale} from "@/lib/server/actions/type";

export default async function ContactPage({params}: { params: Promise<{ id: string, locale: string }> }) {
    const {id, locale} = await params;
    const paletteHospitalId = parseInt(id, 10);
    if (isNaN(paletteHospitalId) || !isLocale(locale)) {
        notFound();
    }

    const merchant = await getMerchantFromPalette(paletteHospitalId);
    if (!merchant) {
        notFound()
    }

    return <ContactClient merchant={merchant} locale={locale}/>
}

