'use server';

import {db} from '@/lib/db';
import {asc, eq} from 'drizzle-orm';
import {simple_service} from '@/lib/db/schema';
import {PALETTE_API_ENDPOINT, WEBHOOK_SECRET} from "@/lib/constants";
import {PaletteGoogleCategory, PaletteGoogleService, PaletteGoogleServiceFeed} from "@/lib/server/actions/type";

export async function getSimpleServicesByPaletteHospitalId(paletteHospitalId: number) {
    const services = await db.query.simple_service.findMany({
        where: eq(simple_service.palette_hospital_id, paletteHospitalId),
        orderBy: asc(simple_service.id),
    });

    if (services.length === 0) {
        return [];
    }

    return [
        {
            category: null,
            services: services.map(({id, service_name, schedule_id, schedule_tag_id}) => ({
                id,
                name: service_name,
                schedule_id,
                schedule_tag_id,
            })),
        },
    ];
}

export async function getServicesFromPalette(paletteHospitalId: number) {
    const url = new URL(
        `/planner/v1/google/${paletteHospitalId}/service`,
        PALETTE_API_ENDPOINT
    );
    const response = await fetch(url, {
        method: 'GET',
        headers: {'Content-Type': 'application/json', 'Authorization': `Bearer ${WEBHOOK_SECRET}`},
    })
    if (!response.ok) {
        return [];
    }
    return (await response.json()) as PaletteGoogleService[];
}

export async function getCategoriesFromPalette(paletteHospitalId: number) {
    const url = new URL(
        `/planner/v1/google/${paletteHospitalId}/category`,
        PALETTE_API_ENDPOINT
    );
    const response = await fetch(url, {
        method: 'GET',
        headers: {'Content-Type': 'application/json', 'Authorization': `Bearer ${WEBHOOK_SECRET}`},
    })
    if (!response.ok) {
        return [];
    }
    return (await response.json()) as PaletteGoogleCategory[];
}

export async function getServiceFeedsFromPalette(paletteHospitalId: number): Promise<PaletteGoogleServiceFeed[]> {
    const services = await getServicesFromPalette(paletteHospitalId);
    const categories = await getCategoriesFromPalette(paletteHospitalId);
    const categoryById = categories.reduce<Record<string, PaletteGoogleCategory>>((acc, category) => {
        acc[category.id] = category;
        return acc;
    }, {});
    return services.filter(s => !!categoryById[s.categoryId]).map(s => ({
            id: s.id,
            hospitalId: s.hospitalId,
            merchantId: s.merchantId,
            category: categoryById[s.categoryId],
            name: s.name,
            description: s.description,
        })
    );
}
