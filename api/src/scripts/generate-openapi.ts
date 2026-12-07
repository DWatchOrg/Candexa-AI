import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { AppModule } from '../app.module';
import { buildOpenApi } from '../common/openapi';

(async () => {
  const app = await NestFactory.create(AppModule, { logger: false });
  const doc = buildOpenApi(app);
  const out = join(__dirname, '../../../packages/api-client/openapi.json');
  mkdirSync(join(out, '..'), { recursive: true });
  writeFileSync(out, JSON.stringify(doc, null, 2) + '\n');
  console.log('wrote', out, Object.keys(doc.paths).length, 'paths');
  await app.close();
})();
