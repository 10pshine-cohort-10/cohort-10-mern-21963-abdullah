import { expect } from 'chai';
import type { Express } from 'express';
import request from 'supertest';
import { createTestApp, tokenService } from './helpers';

const credentials = { email: 'ada@example.com', password: 'correct-horse' };

describe('auth API', () => {
  let app: Express;

  beforeEach(async () => {
    app = createTestApp();
    await request(app)
      .post('/api/auth/signup')
      .send({ ...credentials, displayName: 'Ada' })
      .expect(201);
  });

  it('logs in with a normalised email and never returns the hash', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ ...credentials, email: ' ADA@example.com ' });

    expect(response.status).to.equal(200);
    expect(response.body.user).to.deep.equal({
      id: 1,
      email: credentials.email,
      displayName: 'Ada',
    });
    expect(tokenService.verify(response.body.token)).to.equal(1);
  });

  it('rejects a duplicate email', async () => {
    const response = await request(app)
      .post('/api/auth/signup')
      .send({ ...credentials, displayName: 'Ada again' });

    expect(response.status).to.equal(409);
  });

  it('gives the same error for a wrong password and an unknown email', async () => {
    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ ...credentials, password: 'wrong-password' });
    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .send({ ...credentials, email: 'nobody@example.com' });

    expect(wrongPassword.status).to.equal(401);
    expect(unknownEmail.body).to.deep.equal(wrongPassword.body);
  });

  it('validates sign-up input', async () => {
    const response = await request(app)
      .post('/api/auth/signup')
      .send({ email: 'not-an-email', password: 'short', displayName: '' });

    expect(response.status).to.equal(400);
    expect(response.body.error.code).to.equal('VALIDATION_ERROR');
  });

  it('protects the profile route', async () => {
    await request(app).get('/api/auth/me').expect(401);
    await request(app).get('/api/auth/me').set('Authorization', 'Bearer forged').expect(401);

    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${tokenService.sign(1)}`);

    expect(response.body.user.email).to.equal(credentials.email);
  });
});
