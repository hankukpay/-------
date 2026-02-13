'use server';

import {db} from "@/lib/db";
import {google_service_feed} from "@/lib/db/schema";
import {
    CreateServiceFeedBody,
    UpdateServiceFeedBody,
    UpdateServiceFeedsBody
} from "@/app/api/merchant/[hospitalId]/service-feed/route";
import {getMerchantByPaletteHospitalId} from "@/lib/server/actions/get-merchant";
import {and, eq} from "drizzle-orm";

export async function createServiceFeed(paletteHospitalId: string, body: CreateServiceFeedBody) {
    const merchant = await getMerchantByPaletteHospitalId(paletteHospitalId);
    if (!merchant) {
        throw new Error('Merchant not found');
    }

    const queryResult = await db.insert(google_service_feed).values(
        {
            merchant_id: merchant.id,
            palette_hospital_id: Number(paletteHospitalId),
            service_category: body.category.name,
            service_name: body.service.name,
            service_description: body.service.description,
            rank: body.service.weight,
        }
    ).returning({insertedId: google_service_feed.id})
    const idOrNull = queryResult[0].insertedId;
    if (!idOrNull) {
        throw new Error('Failed to create service feed');
    }

    return idOrNull;
}

export async function updateServiceFeeds(paletteHospitalId: string, body: UpdateServiceFeedsBody) {
    const merchant = await getMerchantByPaletteHospitalId(paletteHospitalId);
    if (!merchant) {
        throw new Error('Merchant not found');
    }
    for (const service of body.services) {
        await db.update(google_service_feed).set({
            service_category: body.category.name,
            service_name: service.name,
            service_description: service.description,
            rank: service.weight,
        }).where(and(
            eq(google_service_feed.palette_hospital_id, merchant.palette_hospital_id),
            eq(google_service_feed.id, Number(service.id))
        ));
    }
}

export async function updateServiceFeed(paletteHospitalId: string, id: string, body: UpdateServiceFeedBody) {
    const merchant = await getMerchantByPaletteHospitalId(paletteHospitalId);
    if (!merchant) {
        throw new Error('Merchant not found');
    }
    await db.update(google_service_feed).set({
        service_name: body.service.name,
        service_description: body.service.description,
        rank: body.service.weight,
    }).where(and(
        eq(google_service_feed.palette_hospital_id, merchant.palette_hospital_id),
        eq(google_service_feed.id, Number(id))
    ));
}

export async function deleteServiceFeed(paletteHospitalId: string, id: string) {
    const merchant = await getMerchantByPaletteHospitalId(paletteHospitalId);
    if (!merchant) {
        throw new Error('Merchant not found');
    }
    await db.delete(google_service_feed).where(and(
        eq(google_service_feed.palette_hospital_id, merchant.palette_hospital_id),
        eq(google_service_feed.id, Number(id))
    ));
}
