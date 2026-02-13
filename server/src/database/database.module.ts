import { Global, Module } from '@nestjs/common';
import * as postgres from 'postgres';
import { ConfigurableDatabaseModule, DATABASE_OPTIONS } from './database.module-definition';
import { drizzle, PostgresJsDatabase } from 'drizzle-orm/postgres-js/driver';
import { DatabaseOptions } from './database-options';
import * as schema from '../schema';

/**
 * For the built-in migrate function with DDL migrations we strongly encourage you to use max: 1 connection configuration.
 *
 * For querying purposes feel free to use pool size of your choice based on your business demands.
 */
export const SEYE_DB = Symbol('SEYE_DB');
export type DB = PostgresJsDatabase;

@Global()
@Module({
  providers: [
    {
      provide: SEYE_DB,
      inject: [DATABASE_OPTIONS],
      useFactory: (options: DatabaseOptions) => {
        const d = postgres(options);
        return drizzle(d, {
          schema: schema,
          logger: options.environment === 'production' ? false : true,
        });
      },
    },
  ],
  exports: [SEYE_DB],
})
export class DatabaseModule extends ConfigurableDatabaseModule {}
