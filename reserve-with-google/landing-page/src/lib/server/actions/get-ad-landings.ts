'use server';

import {db} from '@/lib/db';
import {and, eq} from 'drizzle-orm';
import {ad_landings} from '@/lib/db/schema';

export async function getAdLanding(paletteHospitalId: number, landingId: number) {
  return await db.query.ad_landings.findFirst({
    where: and(
      eq(ad_landings.palette_hospital_id, paletteHospitalId),
      eq(ad_landings.id, landingId),
    ),
  });
}
