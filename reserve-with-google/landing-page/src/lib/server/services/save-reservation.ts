import {db} from '@/lib/db';
import {reservations} from '@/lib/db/schema';

export type SaveReservationParams = {
  paletteHospitalId: number;
  scheduleId: number;
  appointeeId: string;
  date: string; // yyyy-mm-dd
  time: string; // HH:mm or HH:mm:ss
  status: string;
  treatments?: string[];
  requestMessage?: string;
  name: string;
  birthDate: string; // yyyy-mm-dd
  email: string;
  countryCode: string;
  phoneOriginal: string;
  phoneE164?: string;
  simpleServiceId?: number;
  landingId?: number;
  meta?: Record<string, unknown>;
  plannerAppointmentId?: string;
  source?: string;
};

export async function saveReservation(params: SaveReservationParams) {
  const inserted = await db.insert(reservations).values({
    palette_hospital_id: params.paletteHospitalId,
    schedule_id: params.scheduleId,
    appointee_id: params.appointeeId,
    planner_appointment_id: params.plannerAppointmentId,
    reservation_date: params.date,
    reservation_time: params.time,
    status: params.status,
    treatments: (params.treatments ?? []),
    request_message: params.requestMessage,
    name: params.name,
    birth_date: params.birthDate,
    email: params.email,
    country_code: params.countryCode,
    phone_original: params.phoneOriginal,
    phone_e164: params.phoneE164,
    simple_service_id: params.simpleServiceId,
    landing_id: params.landingId,
    meta: params.meta,
    source: params.source,
    created_at: new Date(),
  }).returning({ id: reservations.id });

  return inserted[0];
}
