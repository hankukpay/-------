import { DynamicModule, Global, Module } from '@nestjs/common';
import {
  ConfigurableDatabaseModuleClass,
  DATABASE_MODULE_ASYNC_OPTIONS_TYPE,
  DATABASE_MODULE_OPTIONS_TOKEN,
  DATABASE_MODULE_OPTIONS_TYPE,
} from './database.module-definition';
import * as mysql from 'mysql2/promise';
import * as postgres from 'postgres';
import { drizzle as drizzlePg } from 'drizzle-orm/postgres-js';
import { drizzle as drizzleMysql } from 'drizzle-orm/mysql2';
import {
  GetSecretValueCommand,
  SecretsManagerClient,
} from '@aws-sdk/client-secrets-manager';

@Global()
@Module({})
export class DatabaseModule extends ConfigurableDatabaseModuleClass {
  static registerDatabaseAsync(
    injectionToken: symbol,
    options: typeof DATABASE_MODULE_ASYNC_OPTIONS_TYPE,
  ): DynamicModule {
    const module = super.registerAsync(options);
    module.providers ??= [];
    module.providers.push(this.createDatabaseProvider(injectionToken));
    module.exports = (module.exports ?? []).concat([injectionToken]);
    return module;
  }

  // noinspection JSUnusedGlobalSymbols
  static registerDatabase(
    injectionToken: symbol,
    options: typeof DATABASE_MODULE_OPTIONS_TYPE,
  ): DynamicModule {
    const module = super.register(options);
    module.providers ??= [];
    module.providers.push(this.createDatabaseProvider(injectionToken));
    module.exports = (module.exports ?? []).concat([injectionToken]);
    return module;
  }

  private static createDatabaseProvider = (injectionToken: symbol) => {
    return {
      provide: injectionToken,
      useFactory: async (options: typeof DATABASE_MODULE_OPTIONS_TYPE) => {
        const password = isSecretsManagerArn(options.passwordOrSecretArn)
          ? () => fetchDatabaseSecret(options.passwordOrSecretArn)
          : options.passwordOrSecretArn;

        if (options.kind === 'postgresql') {
          const d = postgres({
            host: options.host,
            port: options.port,
            user: options.user,
            database: options.database,
            password,
            ...options.options,
          });
          return drizzlePg(d, {
            schema: options.schema,
            logger: options.logger,
          });
        }
        // mysql
        const pool = mysql.createPool({
          host: options.host,
          port: options.port,
          user: options.user,
          database: options.database,
          password:
            typeof password === 'function' ? await password() : password,
          ...options.options,
        });
        return drizzleMysql(pool, {
          schema: options.schema,
          logger: options.logger,
          mode: 'default',
        });
      },
      inject: [DATABASE_MODULE_OPTIONS_TOKEN],
    };
  };
}

async function fetchDatabaseSecret(secretArn: string) {
  const SECRETS_MANAGER_DB_PASSWORD_KEY = 'password';
  const client = new SecretsManagerClient({ region: 'ap-northeast-2' });
  const secret = await client.send(
    new GetSecretValueCommand({ SecretId: secretArn }),
  );
  const password: string = secret.SecretString
    ? JSON.parse(secret.SecretString)?.[SECRETS_MANAGER_DB_PASSWORD_KEY]
    : undefined;
  if (!password) {
    throw new Error(
      `Database password not found in Secrets Manager, secretArn: ${secretArn}, key: ${SECRETS_MANAGER_DB_PASSWORD_KEY}`,
    );
  }
  return password;
}

function isSecretsManagerArn(value: string) {
  return value.startsWith('arn:aws:secretsmanager:');
}
