import './common/datadog-tracer';
import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { GlobalExceptionFilter } from './common/global-exception.filter';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as cookieParser from 'cookie-parser';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { join } from 'path';
import { registerHandlebarsHelpers } from './common/handlebars-helpers';
import { setupGracefulShutdown } from 'nestjs-graceful-shutdown';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  app.useGlobalFilters(new GlobalExceptionFilter(app.get(HttpAdapterHost), app.get(WINSTON_MODULE_NEST_PROVIDER)));
  app.use(cookieParser());
  setupGracefulShutdown({ app });
  const swaggerConfig = new DocumentBuilder().setTitle('SEYE CLINIC SERVER').setDescription('SEYE API DESCRIPTION').setVersion('1.0').build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/doc', app, document, {
    swaggerOptions: {
      defaultModelsExpandDepth: 10,
      defaultModelExpandDepth: 10,
      operationsSorter: 'alpha',
      tagsSorter: 'alpha',
    },
  });

  // app.use(helmet());
  // app.use(csurf());
  app.enableCors();
  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));
  app.useStaticAssets(join(__dirname, 'public'));
  app.setBaseViewsDir(join(__dirname, 'views'));
  app.setViewEngine('hbs');
  
  // Register Handlebars helpers
  registerHandlebarsHelpers();
  
  await app.listen(3000);
}

bootstrap();
