import { PoolOptions } from 'mysql2';
import { Options } from 'postgres';
import { ConfigurableModuleBuilder } from '@nestjs/common';
import type { Logger } from 'drizzle-orm/logger';

export const {
  ConfigurableModuleClass: ConfigurableDatabaseModuleClass,
  MODULE_OPTIONS_TOKEN: DATABASE_MODULE_OPTIONS_TOKEN,
  ASYNC_OPTIONS_TYPE: DATABASE_MODULE_ASYNC_OPTIONS_TYPE,
  OPTIONS_TYPE: DATABASE_MODULE_OPTIONS_TYPE,
} = new ConfigurableModuleBuilder<DatabaseModuleOptions>().build();

interface BaseDatabaseOptions {
  kind: 'mysql' | 'postgresql';
  host: string;
  port: number;
  user: string;
  database: string;
  passwordOrSecretArn: string;
  schema?: Record<string, unknown>;
  logger: boolean | Logger;
}

interface MysqlDatabaseOptions extends BaseDatabaseOptions {
  kind: 'mysql';
  options?: Omit<
    PoolOptions,
    'host' | 'port' | 'user' | 'database' | 'password'
  >;
}

interface PostgresqlDatabaseOptions extends BaseDatabaseOptions {
  kind: 'postgresql';
  options?: Omit<
    Options<never>,
    'host' | 'port' | 'user' | 'database' | 'password'
  >;
}

export type DatabaseModuleOptions =
  | MysqlDatabaseOptions
  | PostgresqlDatabaseOptions;
