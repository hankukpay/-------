import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { MainCategoryModule } from './main-category/main-category.module';
import { SubCategoryModule } from './sub-category/sub-category.module';
import { ProductModule } from './product/product.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { BizSmsModule } from './biz-sms/biz-sms.module';
import { SmsVerificationModule } from './sms-verification/sms-verification.module';
import { HttpModule } from '@nestjs/axios';
import { TokenModule } from './token/token.module';
import { CommonStorageModule } from './storage/common-storage.module';
import { EventModule } from './event/event.module';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import { utilities as nestWinstonModuleUtilities } from 'nest-winston/dist/winston.utilities';
import { HomeModule } from './home/home.module';
import { fetchDatabasePassword } from './database/database-options';
import { ToastSmsModule } from './toast/toast-sms.module';
import { AppointmentModule } from './appointment/appointment.module';
import { EmailModule } from './email/email.module';
import { SlackModule } from './slack/slack.module';
import { DrPaletteModule } from './dr-palette/dr-palette.module';
import { AppController } from './app.controller';
import { GracefulShutdownModule } from 'nestjs-graceful-shutdown';

@Module({
  imports: [
    GracefulShutdownModule.forRoot({ gracefulShutdownTimeout: 10000 }),
    WinstonModule.forRoot({
      level: 'info',
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.timestamp(),
            nestWinstonModuleUtilities.format.nestLike('medipass-server', { prettyPrint: true }),
          ),
        }),
      ],
    }),
    ConfigModule.forRoot({ envFilePath: ['.env'], isGlobal: true }),
    SlackModule.forRootAsync({
      useFactory: () => ({
        timeout: 5000,
      }),
    }),
    CommonStorageModule.forRootAsync({
      useFactory: (config: ConfigService) => ({
        region: config.get('AWS_STORAGE_REGION') ?? 'NOT_SET',
        endpoint: config.get('AWS_STORAGE_ENDPOINT') ?? 'NOT_SET',
        env: config.get('ENVIRONMENT') ?? 'local',
      }),
      inject: [ConfigService],
    }),
    BizSmsModule.forRootAsync({
      imports: [HttpModule],
      useFactory: (config: ConfigService) => ({
        accessKey: config.get('NCP_BIZ_SMS_ACCESS_KEY') ?? 'NOT_SET',
        secretKey: config.get('NCP_BIZ_SMS_SECRET_KEY') ?? 'NOT_SET',
        baseUrl: config.get('NCP_BIZ_SMS_BASE_URL') ?? 'NOT_SET',
        serviceUrl: config.get('NCP_BIZ_SMS_SERVICE_URL') ?? 'NOT_SET',
        serviceId: config.get('NCP_BIZ_SMS_SERVICE_ID') ?? 'NOT_SET',
        from: config.get('NCP_BIZ_SMS_FROM') ?? 'NOT_SET',
        timeOutMil: config.get('NCP_BIZ_SMS_TIME_OUT_MIL') ?? 10000,
      }),
      inject: [ConfigService],
    }),
    EmailModule.forRootAsync({
      useFactory: (config: ConfigService) => ({
        region: config.get('AWS_SES_REGION') ?? 'NOT_SET',
        source: config.get('AWS_SES_SOURCE') ?? 'NOT_SET',
      }),
      inject: [ConfigService],
    }),
    ToastSmsModule.forRootAsync({
      imports: [HttpModule],
      useFactory: (config: ConfigService) => ({
        baseUrl: config.get('TOAST_SMS_BASE_URL') ?? 'NOT_SET',
        appKey: config.get('TOAST_SMS_APP_KEY') ?? 'NOT_SET',
        secretKey: config.get('TOAST_SMS_SECRET_KEY') ?? 'NOT_SET',
        sendNo: config.get('TOAST_SMS_SEND_NO') ?? 'NOT_SET',
      }),
      inject: [ConfigService],
    }),
    DrPaletteModule.forRootAsync({
      imports: [HttpModule],
      useFactory: (config: ConfigService) => ({
        baseUrl: config.get('DR_PALETTE_BASE_URL') ?? 'NOT_SET',
      }),
      inject: [ConfigService],
    }),
    DatabaseModule.registerAsync({
      useFactory: (config: ConfigService) => {
        const secretArn = config.get<string>('DATABASE_SECRET_ARN') ?? undefined;
        const password = secretArn ? () => fetchDatabasePassword(secretArn) : (config.get<string>('DATABASE_PASSWORD') ?? undefined);
        return {
          environment: config.get('ENVIRONMENT') ?? 'local',
          host: config.get('DATABASE_HOST') ?? 'localhost',
          port: config.get('DATABASE_PORT') ?? 5432,
          db: config.get('DATABASE_NAME') ?? 'seye',
          username: config.get('DATABASE_USERNAME') ?? 'seye',
          password,
        };
      },
      inject: [ConfigService],
    }),
    //modules
    MainCategoryModule,
    SubCategoryModule,
    ProductModule,
    AuthModule,
    UserModule,
    BizSmsModule,
    SmsVerificationModule,
    TokenModule,
    EventModule,
    HomeModule,
    AppointmentModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
