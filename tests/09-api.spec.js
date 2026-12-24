// API testing: we talk to the ORION server directly, without a web page
const { test, expect } = require('@playwright/test');
const accounts = require('../test-data/accounts.json');

const STAFF = 'http://localhost:8000/api/staff';

test.describe('API', { tag: '@api' }, () => {
  test('TC14 POST, PATCH and GET: create a person, change the name, read the list', async ({ request }) => {
    // Without a login the server must refuse
    expect((await request.get(STAFF)).status()).toBe(401);

    // Sign in. The token is our proof, it is sent with every request
    const login = await (await request.post(`${STAFF}/login`, { data: accounts.admin })).json();
    const headers = { Authorization: `Bearer ${login.token}` };

    const email = `api-${Date.now()}@test.orion`;
    const created = await request.post(STAFF, {
      headers,
      data: { name: 'Ali', email, role: 'operator', password: 'Ali-Test-123' },
    });
    expect(created.status()).toBe(201);
    const id = (await created.json()).id;

    const changed = await request.patch(`${STAFF}/${id}`, { headers, data: { name: 'Ali Raza' } });
    expect(changed.status()).toBe(200);

    const list = await request.get(STAFF, { headers });
    expect(list.status()).toBe(200);
    const person = (await list.json()).items.find((item) => item.id === id);
    expect(person.name).toBe('Ali Raza');
    expect(person.email).toBe(email);
  });

  test('TC15 PUT and DELETE: create and remove a collection in the search database', async ({ request, browserName }) => {
    // ORION itself has no PUT. It keeps its documents in a search database called Qdrant, which does
    const address = `http://localhost:6440/collections/test-${browserName}-${Date.now()}`;
    const created = await request.put(address, { data: { vectors: { size: 4, distance: 'Cosine' } } });
    expect(created.status()).toBe(200);
    expect((await request.get(address)).status()).toBe(200);

    expect((await request.delete(address)).status()).toBe(200);
    expect((await request.get(address)).status()).toBe(404); // it is gone
  });
});
