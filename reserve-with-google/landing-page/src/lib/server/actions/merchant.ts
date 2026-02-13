'use server';

import {db} from "@/lib/db";
import {merchants} from "@/lib/db/schema";
import {MerchantPayload} from "@/app/api/merchant/[hospitalId]/route";
import {eq} from "drizzle-orm";
import {convertPhonePattern} from "@/lib/server/services/convert-phone-pattern";

export async function upsertMerchant(payload: MerchantPayload) {
    await db.insert(merchants).values({
        palette_hospital_id: Number(payload.paletteHospitalId),
        schedule_id: Number(payload.scheduleId),
        title_ko: payload.titleKo,
        description_ko: payload.descriptionKo,
        title_en: payload.titleEn,
        description_en: payload.descriptionEn,
        title_zh: payload.titleZh,
        description_zh: payload.descriptionZh,
        title_ja: payload.titleJa,
        description_ja: payload.descriptionJa,
        phone_number: payload.phoneNumber,
        email: payload.email,
        homepage: payload.homepage,
        address_ko: payload.addressKo,
        address_en: payload.addressEn,
        entity_name: payload.entityName,
        entity_telephone: convertPhonePattern('KR', payload.entityTelephone).e164,
        entity_url: payload.entityUrl,
        entity_location_latitude: parseFloat(payload.entityLocationLatitude),
        entity_location_longitude: parseFloat(payload.entityLocationLongitude),
        entity_address: payload.entityAddress,
        entity_maps_link: payload.entityMapsLink,
        kakao_link: payload.kakaoLink,
        line_link: payload.lineLink,
        whatsapp_link: payload.whatsappLink,
        wechat_link: payload.wechatLink,
    }).onConflictDoUpdate({
        target: merchants.palette_hospital_id,
        set: {
            palette_hospital_id: Number(payload.paletteHospitalId),
            schedule_id: Number(payload.scheduleId),
            title_ko: payload.titleKo,
            description_ko: payload.descriptionKo,
            title_en: payload.titleEn,
            description_en: payload.descriptionEn,
            title_zh: payload.titleZh,
            description_zh: payload.descriptionZh,
            title_ja: payload.titleJa,
            description_ja: payload.descriptionJa,
            phone_number: payload.phoneNumber,
            email: payload.email,
            homepage: payload.homepage,
            address_ko: payload.addressKo,
            address_en: payload.addressEn,
            entity_name: payload.entityName,
            entity_telephone: convertPhonePattern('KR', payload.entityTelephone).e164,
            entity_url: payload.entityUrl,
            entity_location_latitude: parseFloat(payload.entityLocationLatitude),
            entity_location_longitude: parseFloat(payload.entityLocationLongitude),
            entity_address: payload.entityAddress,
            entity_maps_link: payload.entityMapsLink,
            kakao_link: payload.kakaoLink,
            line_link: payload.lineLink,
            whatsapp_link: payload.whatsappLink,
            wechat_link: payload.wechatLink,
        },
    });
}

export async function deleteMerchantByHospitalId(hospitalId: number) {
    await db.delete(merchants).where(eq(merchants.palette_hospital_id, hospitalId));
}