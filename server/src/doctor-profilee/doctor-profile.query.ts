import { Inject } from '@nestjs/common';
import { DB, SEYE_DB } from '../database/database.module';
import { DoctorProfileEntity, DoctorProfileTable } from '../schema';
import { sql } from 'drizzle-orm';
import { DoctorProfileDomain } from './domain/doctor-profile.domain';

export const Locale = ['ko', 'en', 'zh', 'ja'] as const;
export type LocaleType = (typeof Locale)[number];

export class DoctorProfileQuery {
  constructor(@Inject(SEYE_DB) private readonly db: DB) {}

  async list(locale: LocaleType) {
    return await this.db
      .select()
      .from(DoctorProfileTable)
      .orderBy(sql`${DoctorProfileTable.director} DESC NULLS LAST`, sql`${DoctorProfileTable.order} ASC NULLS LAST`, DoctorProfileTable.createdAt)
      .then((rows) => rows.map((r) => doctorProfileDomainMapper(r, locale)));
  }
}

function doctorProfileDomainMapper(entity: DoctorProfileEntity, locale: LocaleType) {
  const { name, position, career } = {
    ko: { name: entity.nameKo, position: entity.positionKo, career: entity.careerKo },
    en: { name: entity.nameEn, position: entity.positionEn, career: entity.careerEn },
    zh: { name: entity.nameZh, position: entity.positionZh, career: entity.careerZh },
    ja: { name: entity.nameJa, position: entity.positionJa, career: entity.careerJa },
  }[locale];

  return new DoctorProfileDomain(
    entity.id,
    entity.director,
    name ?? entity.nameEn ?? entity.nameKo ?? '',
    position ?? entity.positionEn ?? entity.positionKo ?? undefined,
    career ?? entity.careerEn ?? entity.careerKo ?? undefined,
    entity.imageWeb,
    entity.imageMobile,
  );
}
