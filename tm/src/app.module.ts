import { Module, OnApplicationShutdown } from '@nestjs/common';
import { ConfigModule, ConfigService, ConfigType } from '@nestjs/config';
import configuration, { validationSchema } from './config/configuration';
import { ScheduleModule } from '@nestjs/schedule';
import { DatabaseModule } from './database/database.module';
import { DR_PALETTE_DB, SEYE_PUBLIC_DB } from './database/database-options';
import { GoogleSheetsModule } from './google-sheets/google-sheets.module';
import { TmSheetIntegrationsModule } from './tm-sheet-integrations/tm-sheet-integrations.module';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { WebClient } from '@slack/web-api';

@Module({
  imports: [
    AuthModule,
    ConfigModule.forRoot({
      envFilePath: ['.env.development.local', '.env'],
      validationSchema,
      load: [configuration],
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    DatabaseModule.registerDatabaseAsync(SEYE_PUBLIC_DB, {
      useFactory: (cfg: ConfigService<ConfigType<typeof configuration>>) =>
        cfg.getOrThrow('database.seye_public', { infer: true }),
      inject: [ConfigService],
    }),
    DatabaseModule.registerDatabaseAsync(DR_PALETTE_DB, {
      useFactory: (cfg: ConfigService<ConfigType<typeof configuration>>) =>
        cfg.getOrThrow('database.pltt', { infer: true }),
      inject: [ConfigService],
    }),
    GoogleSheetsModule.registerAsync({
      useFactory: (cfg: ConfigService<ConfigType<typeof configuration>>) =>
        cfg.getOrThrow('google.sheets', { infer: true }),
      inject: [ConfigService],
    }),
    TmSheetIntegrationsModule,
  ],
  providers: [
    {
      provide: 'SLACK_WEB_API',
      useFactory: (cfg: ConfigService<ConfigType<typeof configuration>>) => {
        const token = cfg.getOrThrow('slack.oauthToken', { infer: true });
        return new WebClient(token);
      },
      inject: [ConfigService],
    },
  ],
  controllers: [AppController],
})
export class AppModule implements OnApplicationShutdown {
  onApplicationShutdown(signal?: string) {
    console.log('Application is shutting down...');
    console.log('Signal:', signal);
  }
}
