import { Module, OnApplicationShutdown } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import {
  CRMMARKETING_DB,
  DBT_POSTGRES_DB,
  DR_PALETTE_DB,
  SEYE_DB,
  SEYE_PUBLIC_DB,
} from './database/database-options';
import { ScheduleModule } from '@nestjs/schedule';
import { GoogleSheetsModule } from './google-sheets/google-sheets.module';
import { ConfigModule, ConfigService, ConfigType } from '@nestjs/config';
import configuration, { validationSchema } from './config/configuration';
import { CronjobModule } from './cronjob/cronjob.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ['.env.development.local', '.env'],
      validationSchema,
      load: [configuration],
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    DatabaseModule.registerDatabaseAsync(DR_PALETTE_DB, {
      useFactory: (cfg: ConfigService<ConfigType<typeof configuration>>) =>
        cfg.getOrThrow('database.pltt', { infer: true }),
      inject: [ConfigService],
    }),
    DatabaseModule.registerDatabaseAsync(CRMMARKETING_DB, {
      useFactory: (cfg: ConfigService<ConfigType<typeof configuration>>) =>
        cfg.getOrThrow('database.crm', { infer: true }),
      inject: [ConfigService],
    }),
    DatabaseModule.registerDatabaseAsync(SEYE_DB, {
      useFactory: (cfg: ConfigService<ConfigType<typeof configuration>>) =>
        cfg.getOrThrow('database.seye', { infer: true }),
      inject: [ConfigService],
    }),
    DatabaseModule.registerDatabaseAsync(DBT_POSTGRES_DB, {
      useFactory: (cfg: ConfigService<ConfigType<typeof configuration>>) =>
        cfg.getOrThrow('database.dbt', { infer: true }),
      inject: [ConfigService],
    }),
    DatabaseModule.registerDatabaseAsync(SEYE_PUBLIC_DB, {
      useFactory: (cfg: ConfigService<ConfigType<typeof configuration>>) =>
        cfg.getOrThrow('database.seye_public', { infer: true }),
      inject: [ConfigService],
    }),
    GoogleSheetsModule.registerAsync({
      useFactory: (cfg: ConfigService<ConfigType<typeof configuration>>) =>
        cfg.getOrThrow('google.sheets', { infer: true }),
      inject: [ConfigService],
    }),
    CronjobModule,
  ],
})
export class AppModule implements OnApplicationShutdown {
  onApplicationShutdown(signal?: string) {
    console.log('Application is shutting down...');
    console.log('Signal:', signal);
  }
}
