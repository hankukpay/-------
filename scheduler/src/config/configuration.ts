import * as Joi from 'joi';

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production')
    .default('development'),
  PORT: Joi.number().default(3000),

  GOOGLE_SERVICE_ACCOUNT_API_KEY: Joi.string().required(),
  GOOGLE_OAUTH_CLIENT_TOKEN: Joi.string().required(),

  USE_DEV_GOOGLE_SHEET: Joi.boolean().required(),
  DEV_GOOGLE_SHEET_ID: Joi.string().default(''),

  SEYE_DATABASE_HOST: Joi.string().required(),
  SEYE_DATABASE_PORT: Joi.number().default(5432),
  SEYE_DATABASE_USERNAME: Joi.string().required(),
  SEYE_DATABASE_NAME: Joi.string().required(),
  SEYE_DATABASE_PASSWORD_OR_SECRET_ARN: Joi.string().required(),
  SEYE_DATABASE_LOGGING: Joi.boolean().default(false),

  CRM_DATABASE_HOST: Joi.string().required(),
  CRM_DATABASE_PORT: Joi.number().default(3306),
  CRM_DATABASE_USERNAME: Joi.string().required(),
  CRM_DATABASE_NAME: Joi.string().required(),
  CRM_DATABASE_PASSWORD_OR_SECRET_ARN: Joi.string().required(),
  CRM_DATABASE_LOGGING: Joi.boolean().default(false),

  PLTT_DATABASE_HOST: Joi.string().required(),
  PLTT_DATABASE_PORT: Joi.number().default(5432),
  PLTT_DATABASE_USERNAME: Joi.string().required(),
  PLTT_DATABASE_NAME: Joi.string().required(),
  PLTT_DATABASE_PASSWORD_OR_SECRET_ARN: Joi.string().required(),
  PLTT_DATABASE_LOGGING: Joi.boolean().default(false),

  DBT_DATABASE_HOST: Joi.string().required(),
  DBT_DATABASE_PORT: Joi.number().default(5432),
  DBT_DATABASE_USERNAME: Joi.string().required(),
  DBT_DATABASE_NAME: Joi.string().required(),
  DBT_DATABASE_PASSWORD_OR_SECRET_ARN: Joi.string().required(),
  DBT_DATABASE_LOGGING: Joi.boolean().default(false),

  SEYE_PUBLIC_DATABASE_HOST: Joi.string().required(),
  SEYE_PUBLIC_DATABASE_PORT: Joi.number().default(3306),
  SEYE_PUBLIC_DATABASE_USERNAME: Joi.string().required(),
  SEYE_PUBLIC_DATABASE_NAME: Joi.string().required(),
  SEYE_PUBLIC_DATABASE_PASSWORD_OR_SECRET_ARN: Joi.string().required(),
  SEYE_PUBLIC_DATABASE_LOGGING: Joi.boolean().default(false),

  CRONJOB_CUSTOMER_SURVEY_TO_GOOGLE_SHEET: Joi.boolean().default(false),
  CRONJOB_INFLUENCER_AND_PARTNERS_DATA_TO_DB: Joi.boolean().default(false),
  CRONJOB_SALES_RAW_DATA_FOR_SEYE: Joi.boolean().default(false),
  CRONJOB_LEAD_TO_TM_SHEET: Joi.boolean().default(false),
});
export default () => ({
  server: {
    port: parseInt(process.env.PORT!, 10),
  },
  google: {
    sheets: {
      serviceAccountApiKey: process.env.GOOGLE_SERVICE_ACCOUNT_API_KEY!,
    },
    spreadsheets: {
      useDevGoogleSheet: process.env.USE_DEV_GOOGLE_SHEET! === 'true',
      devGoogleSheetId: process.env.DEV_GOOGLE_SHEET_ID!,
    },
    people: {
      credentials: process.env.GOOGLE_OAUTH_CLIENT_TOKEN!,
    },
  },
  database: {
    seye: {
      kind: 'postgresql' as const,
      host: process.env.SEYE_DATABASE_HOST!,
      port: parseInt(process.env.SEYE_DATABASE_PORT!, 10),
      user: process.env.SEYE_DATABASE_USERNAME!,
      database: process.env.SEYE_DATABASE_NAME!,
      passwordOrSecretArn: process.env.SEYE_DATABASE_PASSWORD_OR_SECRET_ARN!,
      logger: process.env.SEYE_DATABASE_LOGGING! === 'true',
    },
    crm: {
      kind: 'mysql' as const,
      host: process.env.CRM_DATABASE_HOST!,
      port: parseInt(process.env.CRM_DATABASE_PORT!, 10),
      user: process.env.CRM_DATABASE_USERNAME!,
      database: process.env.CRM_DATABASE_NAME!,
      passwordOrSecretArn: process.env.CRM_DATABASE_PASSWORD_OR_SECRET_ARN!,
      logger: process.env.CRM_DATABASE_LOGGING! === 'true',
    },
    pltt: {
      kind: 'postgresql' as const,
      host: process.env.PLTT_DATABASE_HOST!,
      port: parseInt(process.env.PLTT_DATABASE_PORT!, 10),
      user: process.env.PLTT_DATABASE_USERNAME!,
      database: process.env.PLTT_DATABASE_NAME!,
      passwordOrSecretArn: process.env.PLTT_DATABASE_PASSWORD_OR_SECRET_ARN!,
      logger: process.env.PLTT_DATABASE_LOGGING! === 'true',
    },
    dbt: {
      kind: 'postgresql' as const,
      host: process.env.DBT_DATABASE_HOST!,
      port: parseInt(process.env.DBT_DATABASE_PORT!, 10),
      user: process.env.DBT_DATABASE_USERNAME!,
      database: process.env.DBT_DATABASE_NAME!,
      passwordOrSecretArn: process.env.DBT_DATABASE_PASSWORD_OR_SECRET_ARN!,
      logger: process.env.DBT_DATABASE_LOGGING! === 'true',
    },
    seye_public: {
      kind: 'mysql' as const,
      host: process.env.SEYE_PUBLIC_DATABASE_HOST!,
      port: parseInt(process.env.SEYE_PUBLIC_DATABASE_PORT!, 10),
      user: process.env.SEYE_PUBLIC_DATABASE_USERNAME!,
      database: process.env.SEYE_PUBLIC_DATABASE_NAME!,
      passwordOrSecretArn:
        process.env.SEYE_PUBLIC_DATABASE_PASSWORD_OR_SECRET_ARN!,
      logger: process.env.SEYE_PUBLIC_DATABASE_LOGGING! === 'true',
    },
  },
  cronjob: {
    customerSurveyToGoogleSheet:
      process.env.CRONJOB_CUSTOMER_SURVEY_TO_GOOGLE_SHEET! === 'true',
    influencerAndPartnersDataToDb:
      process.env.CRONJOB_INFLUENCER_AND_PARTNERS_DATA_TO_DB! === 'true',
    salesRawDataForSeyeJob:
      process.env.CRONJOB_SALES_RAW_DATA_FOR_SEYE! === 'true',
    leadToTmSheet: process.env.CRONJOB_LEAD_TO_TM_SHEET! === 'true',
  },
});
