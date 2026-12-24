// API testing: we talk to the ORION server directly, without a web page
const { test, expect } = require('@playwright/test');
const accounts = require('../test-data/accounts.json');

const SERVER = 'http://localhost:8000';

test.describe('ORION API', { tag: '@api' }, () => {
  let headers; // proof that we are signed in, sent with every request

  test.beforeAll(async ({ request }) => {
    const answer = await request.post(`${SERVER}/api/staff/login`, { data: accounts.admin });
    const login = await answer.json();
    headers = { Authorization: `Bearer ${login.token}` };
  });

  test('TC33 GET: read the staff list', async ({ request }) => {
    const answer = await request.get(`${SERVER}/api/staff`, { headers });
    expect(answer.status()).toBe(200);
    const emails = (await answer.json()).items.map((person) => person.email);
    expect(emails).toContain('admin@test.orion');
  });

  test('TC34 POST and PATCH: create a person, then change the name', async ({ request }) => {
    const email = `api-${Date.now()}@test.orion`;
    const created = await request.post(`${SERVER}/api/staff`, {
      headers,
      data: { name: 'Ali', email, role: 'operator', password: 'Ali-Test-123' },
    });
    expect(created.status()).toBe(201);
    const person = await created.json();
    expect(person.email).toBe(email);

    const changed = await request.patch(`${SERVER}/api/staff/${person.id}`, { headers, data: { name: 'Ali Raza' } });
    expect(changed.status()).toBe(200);
    expect((await changed.json()).name).toBe('Ali Raza');
  });

  test('TC35 POST and DELETE: upload a document, then delete it', async ({ request, browserName }) => {
    const uploaded = await request.post(`${SERVER}/api/documents`, {
      headers,
      multipart: {
        topic: 'sample_cards',
        file: { name: `${browserName}-${Date.now()}.md`, mimeType: 'text/markdown', buffer: Buffer.from('# Test document') },
      },
    });
    expect(uploaded.status()).toBe(202);
    const id = (await uploaded.json()).id;

    const deleted = await request.delete(`${SERVER}/api/documents/${id}`, { headers });
    expect(deleted.status()).toBe(204);

    const list = await (await request.get(`${SERVER}/api/documents`, { headers })).json();
    expect(list.items.find((item) => item.id === id).status).toBe('Deleted');
  });

  test('TC36 PUT: ORION has no PUT address, so it must refuse', async ({ request }) => {
    const answer = await request.put(`${SERVER}/api/settings`, { headers, data: { wait_seconds: 60 } });
    expect(answer.status()).toBe(405); // 405 means "method not allowed"
  });

  test('TC37 PUT and DELETE: create and remove a collection in the search database', async ({ request, browserName }) => {
    // ORION keeps its documents in a search database called Qdrant, which does use PUT
    const address = `http://localhost:6440/collections/test-${browserName}-${Date.now()}`;
    const created = await request.put(address, { data: { vectors: { size: 4, distance: 'Cosine' } } });
    expect(created.status()).toBe(200);
    expect((await request.get(address)).status()).toBe(200);

    expect((await request.delete(address)).status()).toBe(200);
    expect((await request.get(address)).status()).toBe(404); // it is gone
  });

  test('TC38 requests without a login are refused', async ({ request }) => {
    const answer = await request.get(`${SERVER}/api/staff`);
    expect(answer.status()).toBe(401);
  });

  test('TC39 password shorter than 8 letters is refused', async ({ request }) => {
    const answer = await request.post(`${SERVER}/api/staff`, {
      headers,
      data: { name: 'Short', email: 'short@test.orion', role: 'operator', password: '1234567' },
    });
    expect(answer.status()).toBe(400);
  });
});
