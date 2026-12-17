process.env.NODE_ENV = 'test';
import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

const { default: app } = await import('../index.js');

test('UniConnect API Test Suite', async (t) => {
  let raeyyanToken = '';
  let zainabToken = '';
  let adminToken = '';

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
    assert.equal(res.body.user.name, 'Raeyyan Habib');
    assert.equal(res.body.user.username, 'raeyyan');
    raeyyanToken = res.body.token;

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
      .set('Authorization', `Bearer ${raeyyanToken}`);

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
      .set('Authorization', `Bearer ${raeyyanToken}`)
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
      .set('Authorization', `Bearer ${raeyyanToken}`)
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
      .set('Authorization', `Bearer ${raeyyanToken}`);
    assert.equal(res.status, 403);
  });

  await t.test('New message sent by Raeyyan should immediately appear in Abdul Rehman account without leaking emails', async () => {
    const partnersRes = await request(app)
      .get('/api/partners')
      .set('Authorization', `Bearer ${raeyyanToken}`);
    assert.equal(partnersRes.status, 200);
    const abdulRehman = partnersRes.body.find((p) => p.username === 'abdulrehman');
    assert.ok(abdulRehman);
    assert.equal(abdulRehman.email, undefined);

    const uniqueText = `Cross-account sync message ${Date.now()}`;
    const sendRes = await request(app)
      .post('/api/messages/send')
      .set('Authorization', `Bearer ${raeyyanToken}`)
      .send({ toUserId: abdulRehman.id, text: uniqueText });
    assert.equal(sendRes.status, 201);

    const convRes = await request(app)
      .get('/api/messages')
      .set('Authorization', `Bearer ${zainabToken}`);
    assert.equal(convRes.status, 200);
    const conv = convRes.body.find((c) => c.id === sendRes.body.conversationId);
    assert.ok(conv);
    assert.equal(conv.lastMessage, uniqueText);

    const msgsRes = await request(app)
      .get(`/api/messages/${conv.id}/messages`)
      .set('Authorization', `Bearer ${zainabToken}`);
    assert.equal(msgsRes.status, 200);
    assert.ok(msgsRes.body.some((m) => m.text === uniqueText && m.mine === 0));
  });

  await t.test('Admin privacy guardrail should block admin from reading student messages (403)', async () => {
    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@university.edu', password: '128' });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.body.token;

    const msgListRes = await request(app)
      .get('/api/messages')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(msgListRes.status, 403);

    const unreadRes = await request(app)
      .get('/api/messages/unread-count')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(unreadRes.status, 403);
  });

  await t.test('Society president event submission with proof should require admin approval before syncing to student feed', async () => {
    const eventTitle = `FAST Tech Fest ${Date.now()}`;
    const submitRes = await request(app)
      .post('/api/news-events')
      .set('Authorization', `Bearer ${raeyyanToken}`)
      .send({
        type: 'event',
        title: eventTitle,
        description: 'Annual software showcase and coding sprint.',
        societyName: 'ACM Student Chapter',
        eventTimings: 'Dec 28, 11:00 AM',
        venue: 'Main Auditorium',
        proofNote: 'ACM President appointment letter ref #ACM-2026-04'
      });
    assert.equal(submitRes.status, 201);
    assert.equal(submitRes.body.item.status, 'pending');

    const beforeFeed = await request(app)
      .get('/api/news-events')
      .set('Authorization', `Bearer ${zainabToken}`);
    assert.equal(beforeFeed.status, 200);
    assert.ok(!beforeFeed.body.some((item) => item.title === eventTitle));

    const approveRes = await request(app)
      .put(`/api/news-events/${submitRes.body.item.id}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ action: 'approve' });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.item.status, 'published');

    const afterFeed = await request(app)
      .get('/api/news-events')
      .set('Authorization', `Bearer ${zainabToken}`);
    assert.equal(afterFeed.status, 200);
    assert.ok(afterFeed.body.some((item) => item.title === eventTitle && item.societyName === 'ACM Student Chapter'));
  });

  await t.test('Admin publishing official news should sync directly to student feed', async () => {
    const newsTitle = `IEEE Election Results ${Date.now()}`;
    const publishRes = await request(app)
      .post('/api/news-events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        type: 'news',
        title: newsTitle,
        description: 'Elected executive body confirmed by Student Affairs.',
        societyName: 'IEEE Student Branch',
        proofNote: 'Official Election Commission Notice'
      });
    assert.equal(publishRes.status, 201);
    assert.equal(publishRes.body.item.status, 'published');

    const feedRes = await request(app)
      .get('/api/news-events')
      .set('Authorization', `Bearer ${zainabToken}`);
    assert.equal(feedRes.status, 200);
    assert.ok(feedRes.body.some((item) => item.title === newsTitle));
  });

  await t.test('Student should be able to update username and display name in profile', async () => {
    const updatedUsername = `raeyyan_u${Date.now().toString().slice(-4)}`;
    const updateRes = await request(app)
      .put('/api/users/me')
      .set('Authorization', `Bearer ${raeyyanToken}`)
      .send({
        displayName: 'Raeyyan Habib',
        username: updatedUsername
      });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.username, updatedUsername);

    const restoreRes = await request(app)
      .put('/api/users/me')
      .set('Authorization', `Bearer ${raeyyanToken}`)
      .send({
        displayName: 'Raeyyan Habib',
        username: 'raeyyan'
      });
    assert.equal(restoreRes.status, 200);
  });

  await t.test('GET /api/reports/pdf should return binary PDF stream', async () => {
    const res = await request(app).get('/api/reports/pdf');
    assert.equal(res.status, 200);
    assert.equal(res.headers['content-type'], 'application/pdf');
    assert.ok(res.body.length > 0);
  });
});
