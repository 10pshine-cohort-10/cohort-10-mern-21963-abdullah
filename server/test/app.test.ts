import { expect } from 'chai';
import request from 'supertest';
import { createTestApp } from './helpers';

describe('app', () => {
  const app = createTestApp();

  it('reports health', async () => {
    const response = await request(app).get('/health');

    expect(response.status).to.equal(200);
    expect(response.body).to.deep.equal({ status: 'ok' });
  });

  it('returns the standard error shape for unknown routes', async () => {
    const response = await request(app).get('/missing');

    expect(response.status).to.equal(404);
    expect(response.body.error.code).to.equal('NOT_FOUND');
  });

  it('rejects malformed JSON', async () => {
    const response = await request(app)
      .post('/health')
      .set('Content-Type', 'application/json')
      .send('{"broken":');

    expect(response.status).to.equal(400);
    expect(response.body.error.code).to.equal('INVALID_JSON');
  });

  it('rejects an unsupported charset with 415', async () => {
    const response = await request(app)
      .post('/health')
      .set('Content-Type', 'application/json; charset=iso-8859-1')
      .send('{}');

    expect(response.status).to.equal(415);
    expect(response.body).to.deep.equal({
      error: {
        code: 'CHARSET_UNSUPPORTED',
        message: 'Request body charset is not supported',
      },
    });
  });

  it('rejects oversized bodies with 413', async () => {
    const response = await request(app)
      .post('/health')
      .send({ value: 'a'.repeat(3 * 1024 * 1024) });

    expect(response.status).to.equal(413);
    expect(response.body.error.code).to.equal('PAYLOAD_TOO_LARGE');
  });

  it('sends security headers', async () => {
    const response = await request(app).get('/health');

    expect(response.headers['x-content-type-options']).to.equal('nosniff');
    expect(response.headers).to.not.have.property('x-powered-by');
  });
});

