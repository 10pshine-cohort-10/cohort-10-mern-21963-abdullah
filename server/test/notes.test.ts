import { expect } from 'chai';
import type { Express } from 'express';
import request from 'supertest';
import { createTestApp, tokenService } from './helpers';

const owner = `Bearer ${tokenService.sign(1)}`;
const stranger = `Bearer ${tokenService.sign(2)}`;

describe('notes API', () => {
  let app: Express;
  let noteId: number;

  beforeEach(async () => {
    app = createTestApp();
    const response = await request(app)
      .post('/api/notes')
      .set('Authorization', owner)
      .send({ title: 'First', content: '<p>Hello</p><script>alert(1)</script>' })
      .expect(201);
    noteId = response.body.note.id;
  });

  it('requires authentication', async () => {
    await request(app).get('/api/notes').expect(401);
  });

  it('strips unsafe markup before storing', async () => {
    const response = await request(app)
      .get(`/api/notes/${noteId}`)
      .set('Authorization', owner);

    expect(response.body.note.content).to.equal('<p>Hello</p>');
  });

  it("hides another user's note from every operation", async () => {
    const path = `/api/notes/${noteId}`;
    const body = { title: 'Taken', content: '' };

    await request(app).get(path).set('Authorization', stranger).expect(404);
    await request(app).put(path).set('Authorization', stranger).send(body).expect(404);
    await request(app).delete(path).set('Authorization', stranger).expect(404);
    const list = await request(app).get('/api/notes').set('Authorization', stranger);
    expect(list.body.notes).to.deep.equal([]);
  });

  it('updates and deletes a note', async () => {
    const path = `/api/notes/${noteId}`;
    const updated = await request(app)
      .put(path)
      .set('Authorization', owner)
      .send({ title: 'Renamed', content: '<p>Bye</p>' });

    expect(updated.body.note.title).to.equal('Renamed');
    await request(app).delete(path).set('Authorization', owner).expect(204);
    await request(app).get(path).set('Authorization', owner).expect(404);
  });

  it('validates input and ids', async () => {
    await request(app)
      .post('/api/notes')
      .set('Authorization', owner)
      .send({ title: ' ', content: '' })
      .expect(400);
    await request(app).get('/api/notes/abc').set('Authorization', owner).expect(400);
  });
});
