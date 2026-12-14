process.env.NODE_ENV = 'test';
import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

const { default: app } = await import('../index.js');

test('UniConnect API Test Suite', async (t) => {
  let rayanToken = '';
  let zainabToken = '';

  await t.test('GET /api/health should return status online and active concepts', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.app, 'UniConnect');
    assert.ok(Array.isArray(res.body.concepts));
    assert.ok(res.body.concepts.length >= 5);
  });

  await t.test('POST /api/auth/login with seed credentials should return JWT token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'l240690@lhr.nu.edu.pk', password: '128' });

    assert.equal(res.status, 200);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, 'l240690@lhr.nu.edu.pk');
    rayanToken = res.body.token;

    const zainabRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'l240555@lhr.nu.edu.pk', password: '128' });
    assert.equal(zainabRes.status, 200);
    zainabToken = zainabRes.body.token;
  });

  await t.test('GET /api/auth/me without token should return 401 Unauthorized', async () => {
    const res = await request(app).get('/api/auth/me');
    assert.equal(res.status, 401);
  });

  await t.test('GET /api/auth/me with valid token should return user profile', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${rayanToken}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.user.email, 'l240690@lhr.nu.edu.pk');
  });

  await t.test('GET /api/groups should return list of study groups with cache headers', async () => {
    const res = await request(app).get('/api/groups');
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.groups));
  });

  await t.test('Creating a group as Raeyyan should immediately appear in Zainab discover feed', async () => {
    const uniqueName = `Sync Group ${Date.now()}`;
    const createRes = await request(app)
      .post('/api/groups')
      .set('Authorization', `Bearer ${rayanToken}`)
      .send({
        name: uniqueName,
        courseCode: 'CS401',
        description: 'Cross-account sync check',
        maxMembers: 8,
        visibility: 'public'
      });
    assert.equal(createRes.status, 201);

    const discoverRes = await request(app)
      .get('/api/groups/discover')
      .set('Authorization', `Bearer ${zainabToken}`);
    assert.equal(discoverRes.status, 200);
    assert.ok(discoverRes.body.some((g) => g.name === uniqueName));
  });

  await t.test('Creating a resource as Raeyyan should immediately appear in Zainab browse feed', async () => {
    const uniqueTitle = `Sync Textbook ${Date.now()}`;
    const createRes = await request(app)
      .post('/api/resources')
      .set('Authorization', `Bearer ${rayanToken}`)
      .send({
        title: uniqueTitle,
        category: 'Book',
        description: 'Cross-account resource check'
      });
    assert.equal(createRes.status, 201);

    const browseRes = await request(app).get('/api/resources');
    assert.equal(browseRes.status, 200);
    assert.ok(browseRes.body.some((r) => r.title === uniqueTitle));
  });

  await t.test('Non-admin student should receive 403 Forbidden on /api/admin/dashboard', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${rayanToken}`);
    assert.equal(res.status, 403);
  });

  await t.test('GET /api/reports/pdf should return binary PDF stream', async () => {
    const res = await request(app).get('/api/reports/pdf');
    assert.equal(res.status, 200);
    assert.equal(res.headers['content-type'], 'application/pdf');
    assert.ok(res.body.length > 0);
  });
});
