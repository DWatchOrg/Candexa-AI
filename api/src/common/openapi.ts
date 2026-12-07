import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export const buildOpenApi = (app: INestApplication) =>
  SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('Candexa API')
      .setDescription('Contract-first REST API for the Candexa AI platform. Tenant scope comes from the session; every tenant row is protected by Postgres RLS.')
      .setVersion('1.0')
      .addCookieAuth('cx_session', { type: 'apiKey', in: 'cookie' }, 'session')
      .addBearerAuth({ type: 'http', scheme: 'bearer' }, 'api-key')
      .build(),
    { operationIdFactory: (_c, m) => m },
  );
