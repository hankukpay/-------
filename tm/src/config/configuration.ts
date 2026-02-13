import * as Joi from 'joi';

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production')
    .default('development'),
  PORT: Joi.number().default(3000),
  API_SECRET: Joi.string().required().length(64),

  GOOGLE_SERVICE_ACCOUNT_API_KEY: Joi.string().required(),

  SEYE_PUBLIC_DATABASE_HOST: Joi.string().required(),
  SEYE_PUBLIC_DATABASE_PORT: Joi.number().default(3306),
  SEYE_PUBLIC_DATABASE_USERNAME: Joi.string().required(),
  SEYE_PUBLIC_DATABASE_NAME: Joi.string().required(),
  SEYE_PUBLIC_DATABASE_PASSWORD_OR_SECRET_ARN: Joi.string().required(),
  SEYE_PUBLIC_DATABASE_LOGGING: Joi.boolean().default(false),

  PLTT_DATABASE_HOST: Joi.string().required(),
  PLTT_DATABASE_PORT: Joi.number().default(5432),
  PLTT_DATABASE_USERNAME: Joi.string().required(),
  PLTT_DATABASE_NAME: Joi.string().required(),
  PLTT_DATABASE_PASSWORD_OR_SECRET_ARN: Joi.string().required(),
  PLTT_DATABASE_LOGGING: Joi.boolean().default(false),

  SLACK_OAUTH_TOKEN: Joi.string().required(),
});
export default () => ({
  server: {
    port: parseInt(process.env.PORT!, 10),
    apiSecret: process.env.API_SECRET!,
  },
  google: {
    sheets: {
      serviceAccountApiKey: process.env.GOOGLE_SERVICE_ACCOUNT_API_KEY!,
    },
  },
  database: {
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
    pltt: {
      kind: 'postgresql' as const,
      host: process.env.PLTT_DATABASE_HOST!,
      port: parseInt(process.env.PLTT_DATABASE_PORT!, 10),
      user: process.env.PLTT_DATABASE_USERNAME!,
      database: process.env.PLTT_DATABASE_NAME!,
      passwordOrSecretArn: process.env.PLTT_DATABASE_PASSWORD_OR_SECRET_ARN!,
      logger: process.env.PLTT_DATABASE_LOGGING! === 'true',
    },
  },
  slack: {
    oauthToken: process.env.SLACK_OAUTH_TOKEN!,
  },
});
