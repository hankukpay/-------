'use server';

import {db} from '@/lib/db';
import {merchants} from '@/lib/db/schema';
import {eq, InferSelectModel} from 'drizzle-orm';
import {PALETTE_API_ENDPOINT, WEBHOOK_SECRET} from "@/lib/constants";
import {PaletteGoogleMerchant} from "@/lib/server/actions/type";

export async function getMerchantById(id: number, locale: string) {
    const merchant = await db.query.merchants.findFirst({
        where: eq(merchants.id, id),
    });
    if (!merchant) {
        return undefined;
    }
    return makeMerchantLike(merchant, locale)
}


export async function getMerchantByPaletteHospitalId(paletteHospitalId: string) {
    const merchant = await db.query.merchants.findFirst({
        where: eq(merchants.palette_hospital_id, Number(paletteHospitalId)),
    });
    if (!merchant) {
        return undefined;
    }
    return makeMerchantLike(merchant, 'ko')
}

function makeMerchantLike(merchant: InferSelectModel<typeof merchants>, locale: string) {
    const dayOrder = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    const {
        title_ko, description_ko, tags_ko,
        title_en, description_en, tags_en,
        title_zh, description_zh, tags_zh,
        title_ja, description_ja, tags_ja,
        address_ko, address_en,
        operating_hours,
        ...rest
    } = merchant;
    let title: string | undefined | null;
    let description: string | undefined | null;
    let tags: string[] | undefined | null;
    let address: string | undefined | null;

    switch (locale) {
        case 'ko':
            title = title_ko;
            description = description_ko;
            tags = tags_ko;
            address = address_ko;
            break;
        case 'en':
            title = title_en;
            description = description_en;
            tags = tags_en;
            address = address_en;
            break;
        case 'zh':
            title = title_zh;
            description = description_zh;
            tags = tags_zh;
            address = address_en;
            break;
        case 'ja':
            title = title_ja;
            description = description_ja;
            tags = tags_ja;
            address = address_en;
            break;
    }
    return {
        ...rest,
        title: title || title_en || title_ko || '',
        description: description || description_en || '',
        tags: tags || tags_en || [],
        address: address || address_en || address_ko || '',
        operating_hours:
            Object.entries(operating_hours ?? {})
                .sort(([dayA], [dayB]) => dayOrder.indexOf(dayA) - dayOrder.indexOf(dayB)),
    };
}

export async function getMerchantFromPalette(paletteHospitalId: number) {
    const url = new URL(
        `/planner/v1/google/${paletteHospitalId}/merchant`,
        PALETTE_API_ENDPOINT
    );
    const response = await fetch(url, {
        method: 'GET',
        headers: {'Content-Type': 'application/json', 'Authorization': `Bearer ${WEBHOOK_SECRET}`},
    })
    if (!response.ok) {
        return null;
    }
    return (await response.json()) as PaletteGoogleMerchant;
}

export async function getMerchants() {
    const url = new URL(
      `/planner/v1/google/merchant`,
      PALETTE_API_ENDPOINT
    );
    const response = await fetch(url, {
        method: 'GET',
        headers: {'Content-Type': 'application/json', 'Authorization': `Bearer ${WEBHOOK_SECRET}`},
    })
    if (!response.ok) {
        return [];
    }
    // 팔레트 체험 의원 (hospitalId:21) 제외
    return ((await response.json()) as PaletteGoogleMerchant[]).filter(p => p.hospitalId !== '21')
}
