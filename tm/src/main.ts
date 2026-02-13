import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService, ConfigType } from '@nestjs/config';
import configuration from './config/configuration';
import { AuthGuard } from './auth/auth.guard';

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/v1');
  app.useGlobalGuards(new AuthGuard(app.get(ConfigService)));
  app.enableShutdownHooks();
  const port = app
    .get<ConfigService<ConfigType<typeof configuration>>>(ConfigService)
    .getOrThrow('server.port', { infer: true });
  await app.listen(port);
}

bootstrap();
