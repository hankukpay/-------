import {
    bigint,
    boolean,
    integer,
    jsonb,
    pgTable,
    real,
    serial,
    text,
    timestamp,
    uniqueIndex,
} from 'drizzle-orm/pg-core';

type OperationalHours = {
  monday: { start: string; end: string; }
  tuesday: { start: string; end: string; }
  wednesday: { start: string; end: string; }
  thursday: { start: string; end: string; }
  friday: { start: string; end: string; }
  saturday: { start: string; end: string; }
  sunday: { start: string; end: string; }
}


export const merchants = pgTable('merchants', {
  id: serial().primaryKey(),
  palette_hospital_id: bigint({ mode: 'number' }).notNull(),
  schedule_id: bigint({ mode: 'number' }).notNull(),
  schedule_tag_id: bigint({ mode: 'number' }),
  title_ko: text().notNull(),
  description_ko: text(),
  tags_ko: jsonb().$type<string[]>(),
  title_en: text(),
  description_en: text(),
  tags_en: jsonb().$type<string[]>(),
  title_zh: text(),
  description_zh: text(),
  tags_zh: jsonb().$type<string[]>(),
  title_ja: text(),
  description_ja: text(),
  tags_ja: jsonb().$type<string[]>(),
  phone_number: text(),
  email: text(),
  homepage: text(),
  address_ko: text(),
  address_en: text(),
  operating_hours: jsonb().$type<OperationalHours>(),
  kakao_link: text(),
  line_link: text(),
  whatsapp_link: text(),
  wechat_link: text(),

  entity_name: text().notNull(),
  entity_telephone: text().notNull(),
  entity_url: text().notNull(),
  entity_location_latitude: real().notNull(),
  entity_location_longitude: real().notNull(),
  entity_address: text().notNull(),
  entity_maps_link: text(),

  entity_country: text(),
  entity_locality: text(),
  entity_region: text(),
  entity_postal_code: text(),
  entity_street_address: text(),
}, (table) => ({
    palette_hospital_id_idx: uniqueIndex('merchants_palette_hospital_id_idx').on(table.palette_hospital_id),
}));

export const google_service_feed = pgTable('google_service_feed', {
  id: serial().primaryKey(),
  merchant_id: integer().notNull(),
  palette_hospital_id: bigint({ mode: 'number' }).notNull(),
  service_name: jsonb().$type<Record<string, string>>().notNull(),
  service_category: jsonb().$type<Record<string, string>>().notNull(),
  service_description: jsonb().$type<Record<string, string>>().notNull(),
  rank: integer().notNull(),
});

export const simple_service = pgTable('simple_service', {
  id: serial().primaryKey(),
  merchant_id: integer().notNull(),
  palette_hospital_id: bigint({ mode: 'number' }).notNull(),
  service_name: text().notNull(),
  schedule_id: bigint({ mode: 'number' }).notNull(),
  schedule_tag_id: bigint({ mode: 'number' }).notNull(),
});

export const authCodes = pgTable('auth_codes', {
  id: serial().primaryKey(),
  email: text().notNull(),
  code: text().notNull(),
  confirmed: boolean().notNull().default(false),
  created_at: timestamp({ withTimezone: true }).notNull(),
});

export const ad_landings = pgTable('ad_landings', {
  id: serial().primaryKey(),
  palette_hospital_id: bigint({ mode: 'number' }).notNull(),
  schedule_id: bigint({ mode: 'number' }).notNull(),
  ad_image_url: text(),
  request_placeholder_text: text(),
  name: text().notNull(),
});

export const reservations = pgTable('reservations', {
  id: serial().primaryKey(),
  // linkage
  palette_hospital_id: bigint({ mode: 'number' }).notNull(),
  schedule_id: bigint({ mode: 'number' }).notNull(),
  // identifiers
  appointee_id: text().notNull(),
  planner_appointment_id: text(),
  // booking info
  reservation_date: text().notNull(),
  reservation_time: text().notNull(),
  status: text().notNull(),
  treatments: jsonb().$type<string[]>().notNull().default([]),
  request_message: text(),
  // person info
  name: text().notNull(),
  birth_date: text().notNull(),
  email: text().notNull(),
  country_code: text().notNull(),
  phone_original: text().notNull(),
  phone_e164: text(),
  // optional references
  simple_service_id: integer(),
  landing_id: integer(),
  // misc
  meta: jsonb().$type<Record<string, unknown>>(),
  source: text(),
  created_at: timestamp({ withTimezone: true }).notNull(),
});
