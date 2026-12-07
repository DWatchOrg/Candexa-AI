import { Test } from '@nestjs/testing';
import { ValidationPipe, INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../app.module';

describe('API', () => {
  let app: INestApplication;
  beforeAll(async () => {
    const m = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = m.createNestApplication(); app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true })); await app.init();
  });
  afterAll(() => app.close());

  it('model keys are write-only: only last four returned', async () => {
    const r = await request(app.getHttpServer()).post('/v1/model-connections').send({ provider: 'openai', label: 'Prod', apiKey: 'sk-secret-1234', monthlyCap: 500 }).expect(201);
    expect(r.body.keyLast4).toBe('1234');
    expect(JSON.stringify(r.body)).not.toContain('sk-secret');
    const l = await request(app.getHttpServer()).get('/v1/model-connections').expect(200);
    expect(JSON.stringify(l.body)).not.toContain('sk-secret');
  });
  it('api key secret shown once, hash never returned', async () => {
    const c = await request(app.getHttpServer()).post('/v1/api-keys').send({ name: 'ci', scopes: ['reports:read'] }).expect(201);
    expect(c.body.secret).toMatch(/^cx_live_/);
    const l = await request(app.getHttpServer()).get('/v1/api-keys').expect(200);
    expect(JSON.stringify(l.body)).not.toContain(c.body.secret);
  });
  it('validates bodies', async () => { await request(app.getHttpServer()).post('/v1/invites').send({ email: 'nope' }).expect(400); });
});
