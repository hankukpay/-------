import {
  boolean,
  date,
  integer,
  json,
  jsonb,
  numeric,
  pgEnum,
  pgSchema,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { relations, sql } from 'drizzle-orm';
// common enum
// ISO 639-1 Language Codes https://www.w3schools.com/tags/ref_language_codes.asp
export const LanguageTypeEnum = pgEnum('language_type_enum', ['en', 'ja', 'zh', 'ko']);
export type LanguageTypeOption = (typeof LanguageTypeEnum.enumValues)[number];

export const MainCategoryTable = pgTable('main_category', {
  id: serial('id').primaryKey(),
  seq: integer('seq').default(0).notNull(),
});
export type MainCategoryEntity = typeof MainCategoryTable.$inferSelect;
export type NewMainCategoryEntity = typeof MainCategoryTable.$inferInsert;

// noinspection JSUnusedGlobalSymbols
export const MainCategoryRelations = relations(MainCategoryTable, ({ many }) => ({
  translates: many(MainCategoryTranslateTable),
}));

export const MainCategoryTranslateTable = pgTable(
  'main_category_translate',
  {
    mainCategoryId: integer('main_category_id')
      .notNull()
      .references(() => MainCategoryTable.id),
    languageType: LanguageTypeEnum('language_type').notNull(),
    name: varchar('name', { length: 256 }),
  },
  (table) => {
    return {
      localTypeUIndex: uniqueIndex('main_cate_t_local_type_uindex').on(table.languageType, table.mainCategoryId),
    };
  },
);
export type MainCategoryTranslateEntity = typeof MainCategoryTranslateTable.$inferSelect;
export type NewMainCategoryTranslateEntity = typeof MainCategoryTranslateTable.$inferInsert;

// noinspection JSUnusedGlobalSymbols
export const MainCategoryTranslateRelations = relations(MainCategoryTranslateTable, ({ one }) => ({
  mainCategory: one(MainCategoryTable, {
    fields: [MainCategoryTranslateTable.mainCategoryId],
    references: [MainCategoryTable.id],
  }),
}));

export const SubCategoryTable = pgTable(
  'sub_category',
  {
    id: serial('id').primaryKey(),
    code: varchar('code', { length: 128 }),
    seq: integer('seq').default(0).notNull(),
  },
  (table) => {
    return {
      codeUIndex: uniqueIndex('sub_category_code_uindex').on(table.code),
    };
  },
);
export type SubCategoryEntity = typeof SubCategoryTable.$inferSelect;
export type NewSubCategoryEntity = typeof SubCategoryTable.$inferInsert;

// noinspection JSUnusedGlobalSymbols
export const SubCategoryRelations = relations(SubCategoryTable, ({ many }) => ({
  translates: many(SubCategoryTranslateTable),
}));

export const SubCategoryTranslateTable = pgTable(
  'sub_category_translate',
  {
    subCategoryId: integer('sub_category_id')
      .notNull()
      .references(() => SubCategoryTable.id),
    languageType: LanguageTypeEnum('language_type').notNull(),
    name: varchar('name', { length: 256 }),
    description: text('description'),
  },
  (table) => {
    return {
      localTypeUIndex: uniqueIndex('sub_cate_t_local_type_uindex').on(table.languageType, table.subCategoryId),
    };
  },
);
export type SubCategoryTranslateEntity = typeof SubCategoryTranslateTable.$inferSelect;
export type NewSubCategoryTranslateEntity = typeof SubCategoryTranslateTable.$inferInsert;

// noinspection JSUnusedGlobalSymbols
export const SubCategoryTranslateRelations = relations(SubCategoryTranslateTable, ({ one }) => ({
  subCategory: one(SubCategoryTable, {
    fields: [SubCategoryTranslateTable.subCategoryId],
    references: [SubCategoryTable.id],
  }),
}));

export const ProductTable = pgTable(
  'product',
  {
    id: serial('id').primaryKey(),
    seq: integer('seq').default(0).notNull(),
    amount: numeric('amount'),
    isEventActive: boolean('is_event_active').default(false).notNull(),
    originAmount: numeric('origin_amount'),
    eventStartAt: timestamp('event_start_at', { mode: 'date', precision: 3, withTimezone: true }),
    eventEndAt: timestamp('event_end_at', { mode: 'date', precision: 3, withTimezone: true }),
    displayOnHomepage: boolean('display_on_homepage').default(false).notNull(),
    code: varchar('code', { length: 64 }),
  },
  (table) => {
    return {
      codeUIndex: uniqueIndex('product_code_uindex').on(table.code),
    };
  },
);
export type ProductEntity = typeof ProductTable.$inferSelect;
export type NewProductEntity = typeof ProductTable.$inferInsert;

// noinspection JSUnusedGlobalSymbols
export const ProductRelations = relations(ProductTable, ({ many }) => ({
  translates: many(ProductTranslateTable),
}));

export const ProductTranslateTable = pgTable(
  'product_translate',
  {
    productId: integer('product_id')
      .notNull()
      .references(() => ProductTable.id),
    languageType: LanguageTypeEnum('language_type').notNull(),
    name: varchar('name', { length: 512 }),
    description: text('description'),
    post_treatment_precautions: text('post_treatment_precautions'),
    other_recommendations: text('other_recommendations'),
    notes: text('notes'),
  },
  (table) => {
    return {
      localTypeUIndex: uniqueIndex('product_t_local_type_uindex').on(table.languageType, table.productId),
    };
  },
);
export type ProductTranslateEntity = typeof ProductTranslateTable.$inferSelect;
export type NewProductTranslateEntity = typeof ProductTranslateTable.$inferInsert;

// noinspection JSUnusedGlobalSymbols
export const ProductTranslateRelations = relations(ProductTranslateTable, ({ one }) => ({
  product: one(ProductTable, {
    fields: [ProductTranslateTable.productId],
    references: [ProductTable.id],
  }),
}));

export const EventTable = pgTable(
  'event',
  {
    id: serial('id').primaryKey(),
    code: varchar('code', { length: 128 }),
    seq: integer('seq').default(0).notNull(),
  },
  (table) => {
    return {
      codeUIndex: uniqueIndex('event_code_uindex').on(table.code),
    };
  },
);
export type EventEntity = typeof EventTable.$inferSelect;
export type NewEventEntity = typeof EventTable.$inferInsert;

// noinspection JSUnusedGlobalSymbols
export const EventRelations = relations(EventTable, ({ many }) => ({
  translates: many(EventTranslateTable),
}));

export const EventTranslateTable = pgTable(
  'event_translate',
  {
    eventId: integer('event_id')
      .notNull()
      .references(() => EventTable.id),
    languageType: LanguageTypeEnum('language_type').notNull(),
    name: varchar('name', { length: 256 }),
    description: text('description'),
    image: varchar('image', { length: 256 }),
  },
  (table) => {
    return {
      localTypeUIndex: uniqueIndex('event_t_local_type_uindex').on(table.languageType, table.eventId),
    };
  },
);
export type EventTranslateEntity = typeof EventTranslateTable.$inferSelect;
export type NewEventTranslateEntity = typeof EventTranslateTable.$inferInsert;

// noinspection JSUnusedGlobalSymbols
export const EventTranslateRelations = relations(EventTranslateTable, ({ one }) => ({
  event: one(EventTable, {
    fields: [EventTranslateTable.eventId],
    references: [EventTable.id],
  }),
}));

export const MainCategory_SubCategoryTable = pgTable(
  'main_category_sub_category',
  {
    mainCategoryId: integer('main_category_id')
      .notNull()
      .references(() => MainCategoryTable.id),
    subCategoryId: integer('sub_category_id')
      .notNull()
      .references(() => SubCategoryTable.id),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.mainCategoryId, t.subCategoryId] }),
  }),
);
// noinspection JSUnusedGlobalSymbols
export type MainCategory_SubCategoryEntity = typeof MainCategory_SubCategoryTable.$inferSelect;
// noinspection JSUnusedGlobalSymbols
export type NewMainCategory_SubCategoryEntity = typeof MainCategory_SubCategoryTable.$inferInsert;

export const SubCategory_ProductTable = pgTable(
  'sub_category_product',
  {
    subCategoryId: integer('sub_category_id')
      .notNull()
      .references(() => SubCategoryTable.id),
    productId: integer('product_id')
      .notNull()
      .references(() => ProductTable.id),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.subCategoryId, t.productId] }),
  }),
);
// noinspection JSUnusedGlobalSymbols
export type SubCategory_ProductEntity = typeof SubCategory_ProductTable.$inferSelect;
// noinspection JSUnusedGlobalSymbols
export type NewSubCategory_ProductEntity = typeof SubCategory_ProductTable.$inferInsert;

export const Event_ProductTable = pgTable(
  'event_product',
  {
    eventId: integer('event_id')
      .notNull()
      .references(() => EventTable.id),
    productId: integer('product_id')
      .notNull()
      .references(() => ProductTable.id),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.eventId, t.productId] }),
  }),
);
// noinspection JSUnusedGlobalSymbols
export type Event_ProductEntity = typeof Event_ProductTable.$inferSelect;
// noinspection JSUnusedGlobalSymbols
export type NewEvent_ProductEntity = typeof Event_ProductTable.$inferInsert;

export const UserTable = pgTable('user', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 100 }).notNull().unique(),
  password: varchar('password', { length: 256 }).notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  role: json('role').$type<string[]>().notNull(),
  updatedAt: timestamp('updated_at', { mode: 'date', precision: 3, withTimezone: true }),
  createdAt: timestamp('created_at', { mode: 'date', precision: 3, withTimezone: true }).defaultNow().notNull(),
});
export type UserEntity = typeof UserTable.$inferSelect;
export type NewUserEntity = typeof UserTable.$inferInsert;

export const tokenSubjectTypeEnum = pgEnum('token_subject_type', ['ADMIN', 'HOMEPAGE']);
export const tokenStatusTypeEnum = pgEnum('token_status_type', ['ACTIVE', 'REVOKE']);
export const TokenTable = pgTable('token', {
  subjectType: tokenSubjectTypeEnum('subject_type').notNull(),
  status: tokenStatusTypeEnum('status').notNull(),
  userId: varchar('user_id', { length: 256 }).notNull(),
  jti: varchar('jti', { length: 256 }).notNull(),
  hashedRefreshToken: varchar('hashed_refresh_token', { length: 256 }).notNull(),
  issuedAt: timestamp('issued_at', { mode: 'date', precision: 3, withTimezone: true }).notNull(),
  expiresAt: timestamp('expires_at', { mode: 'date', precision: 3, withTimezone: true }).notNull(),
});
export type TokenEntity = typeof TokenTable.$inferSelect;
export type NewTokenEntity = typeof TokenTable.$inferInsert;
export type SEYETokenSubjectTypeEnum = (typeof tokenSubjectTypeEnum.enumValues)[number];
export type TokenStatusTypeEnum = (typeof tokenStatusTypeEnum.enumValues)[number];

export const smsVerificationStatusEnum = pgEnum('sms_verification_status', ['INIT', 'SENT', 'VERIFIED', 'FAIL', 'EXPIRED']);
export const SmsVerificationTable = pgTable('sms_verification', {
  id: uuid('id').defaultRandom().primaryKey(),
  status: smsVerificationStatusEnum('status').default('INIT').notNull(),
  countryCode: varchar('country_code', { length: 6 }).notNull(),
  mobile: varchar('mobile', { length: 30 }).notNull(),
  code: varchar('code', { length: 6 }).notNull(),
  requestId: varchar('request_id', { length: 256 }),
  requestedAt: timestamp('requested_at', { mode: 'date', precision: 3, withTimezone: true }),
  statusCode: varchar('status_code', { length: 5 }),
  statusName: varchar('status_name', { length: 100 }),
  message: varchar('message', { length: 256 }),
  expiresAt: timestamp('expires_at', { mode: 'date', precision: 3, withTimezone: true }),
  createdAt: timestamp('created_at', { mode: 'date', precision: 3, withTimezone: true }).defaultNow().notNull(),
});
export type SmsVerificationEntity = typeof SmsVerificationTable.$inferSelect;
export type NewSmsVerificationEntity = typeof SmsVerificationTable.$inferInsert;
export type SmsVerificationStatusEnum = (typeof smsVerificationStatusEnum.enumValues)[number];

export type AppointmentProduct = { code: string; amount: number; isEventActive: boolean };
export const AppointmentTable = pgTable('appointment', {
  id: serial('id').primaryKey(),
  language: varchar('language', { length: 10 }).notNull(),
  hospitalId: varchar('hospital_id', { length: 50 }).notNull(),
  scheduleId: varchar('schedule_id', { length: 50 }).notNull(),
  scheduleName: varchar('schedule_name', { length: 1024 }).notNull(),
  appointmentId: varchar('appointment_id', { length: 50 }).notNull(),
  name: varchar('name', { length: 512 }).notNull(),
  countryCode: varchar('country_code', { length: 6 }).notNull(),
  mobile: varchar('mobile', { length: 30 }).notNull(),
  email: varchar('email', { length: 512 }).notNull(),
  date: varchar('date', { length: 10 }).notNull(),
  time: varchar('time', { length: 10 }).notNull(),
  products: jsonb('products').$type<AppointmentProduct[]>().notNull(),
  requestDetails: text('request_details'),
  referralCode: varchar('referral_code', { length: 512 }),
  sourceURL: varchar('source_url', { length: 4096 }),
  userAgent: varchar('user_agent', { length: 512 }),
  referer: varchar('referer', { length: 1024 }),
  ip: varchar('ip', { length: 50 }),
  emailRequestId: varchar('email_request_id', { length: 256 }),
  host: varchar('host', { length: 1024 }),
  birthDate: varchar('birth_date', { length: 10 }),
  createdAt: timestamp('created_at', { mode: 'date', precision: 3, withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { mode: 'date', precision: 3, withTimezone: true }),
  updatedAt: timestamp('updated_at', { mode: 'date', precision: 3, withTimezone: true }),
});

export type AppointmentEntity = typeof AppointmentTable.$inferSelect;
export type NewAppointmentEntity = typeof AppointmentTable.$inferInsert;

export const ProductCalculatedPriceTable = pgTable(
  'product_calculated_price',
  {
    id: serial('id').primaryKey(),
    code: varchar('code', { length: 64 }).notNull(),
    salePrice: numeric('sale_price').notNull(),
    calculatedPrice: numeric('calculated_price').notNull(),
    percentage: numeric('percentage').notNull(),
    createdAt: timestamp('created_at', { mode: 'date', precision: 3, withTimezone: true }).defaultNow().notNull(),
  },
  (table) => {
    return {
      codeUIndex: uniqueIndex('product_calculated_price_code_uindex').on(table.code),
    };
  },
);
export type ProductCalculatedPriceEntity = typeof ProductCalculatedPriceTable.$inferSelect;
export type NewProductCalculatedPriceEntity = typeof ProductCalculatedPriceTable.$inferInsert;

export const DoctorProfileTable = pgTable(
  'doctor_profile',
  {
    id: serial('id').primaryKey(),
    director: boolean('director').default(false).notNull(),
    nameKo: varchar('name_ko', { length: 256 }).notNull(),
    nameEn: varchar('name_en', { length: 256 }),
    nameZh: varchar('name_zh', { length: 256 }),
    nameJa: varchar('name_ja', { length: 256 }),
    positionKo: varchar('position_ko', { length: 256 }),
    positionEn: varchar('position_en', { length: 256 }),
    positionZh: varchar('position_zh', { length: 256 }),
    positionJa: varchar('position_ja', { length: 256 }),
    careerKo: text('career_ko'),
    careerEn: text('career_en'),
    careerZh: text('career_zh'),
    careerJa: text('career_ja'),
    imageWeb: varchar('image_web', { length: 512 }).notNull(),
    imageMobile: varchar('image_mobile', { length: 512 }).notNull(),
    order: integer('order'),
    createdAt: timestamp('created_at', { mode: 'date', precision: 3, withTimezone: true }).defaultNow().notNull(),
  },
  (table) => {
    return {
      directorUIndex: uniqueIndex('doctor_profile_director_uindex').on(table.director).where(sql`director
      = true`),
    };
  },
);
export type DoctorProfileEntity = typeof DoctorProfileTable.$inferSelect;
export type NewDoctorProfileEntity = typeof DoctorProfileTable.$inferInsert;

export const ForeignPhoneMappingTable = pgTable(
  'foreign_phone_mapping',
  {
    id: serial('id').primaryKey(),
    hospitalId: varchar('hospital_id', { length: 50 }).notNull(),
    phoneNumber: varchar('phone_number', { length: 30 }).notNull(),
    createdAt: timestamp('created_at', { mode: 'date', precision: 3, withTimezone: true }).defaultNow().notNull(),
  },
  (table) => {
    return {
      phoneUIndex: uniqueIndex('foreign_phone_mapping_phone_uindex').on(table.hospitalId, table.phoneNumber),
    };
  },
);
export type ForeignPhoneMappingEntity = typeof ForeignPhoneMappingTable.$inferSelect;
export type NewForeignPhoneMappingEntity = typeof ForeignPhoneMappingTable.$inferInsert;

export const InfluencerAndPartnersTable = pgSchema('external_data').table('influencer_and_partners', {
  id: serial('id').primaryKey(),
  no: varchar('no', { length: 512 }).notNull(),
  type: varchar('type', { length: 512 }).notNull(),
  name: varchar('name', { length: 512 }),
  code: varchar('code', { length: 512 }).notNull(),
  description: varchar('description', { length: 1024 }),
  meta: jsonb('meta'),
  createdAt: timestamp('created_at', { mode: 'date', precision: 3, withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { mode: 'date', precision: 3, withTimezone: true }),
});
export type InfluencerAndPartnerEntity = typeof InfluencerAndPartnersTable.$inferSelect;

export const PopupRedirectTable = pgTable('popup_redirects', {
  id: integer('id').primaryKey(),
  uniqueKey: text('unique_key').notNull(),
  redirectUrl: text('redirect_url').notNull(),
  endDate: date('end_date', { mode: 'date' }).notNull(),
  createdAt: timestamp('created_at', { mode: 'date', precision: 3, withTimezone: true }).defaultNow(),
  imageUrls: jsonb('image_urls').$type<Record<string, string> | null>(),
});
export type PopupRedirectEntity = typeof PopupRedirectTable.$inferSelect;
export type NewPopupRedirectEntity = typeof PopupRedirectTable.$inferInsert;
