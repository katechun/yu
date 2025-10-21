const request = require('supertest');
const app = require('../src/app');
const { initStore, getDb } = require('../src/store');

beforeAll(() => {
  initStore();
});

describe('RBAC enforcement', () => {
  test('requires auth', async () => {
    const res = await request(app).get('/boats');
    expect(res.statusCode).toBe(401);
  });

  test('user cannot access admin endpoints', async () => {
    const reg = await request(app).post('/auth/register').send({ email: 'user1@example.com', password: 'pass123', role: 'user' });
    const token = reg.body.accessToken;
    const res = await request(app).get('/captains').set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(403);
  });

  test('captain cannot approve voyage; admin can', async () => {
    // login admin
    const adminLogin = await request(app).post('/auth/login').send({ email: 'admin@example.com', password: 'adminpass' });
    expect(adminLogin.statusCode).toBe(200);
    const adminToken = adminLogin.body.accessToken;

    // create captain and login
    const createCap = await request(app).post('/captains').set('Authorization', `Bearer ${adminToken}`).send({ email: 'cap2@example.com', password: 'cap2pass' });
    expect(createCap.statusCode).toBe(201);

    const captainLogin = await request(app).post('/auth/login').send({ email: 'cap2@example.com', password: 'cap2pass' });
    expect(captainLogin.statusCode).toBe(200);
    const captainToken = captainLogin.body.accessToken;

    // captain creates a boat
    const boat = await request(app).post('/boats').set('Authorization', `Bearer ${captainToken}`).send({ name: 'Sea Ray', registrationNumber: 'SR-100', capacity: 10 });
    expect(boat.statusCode).toBe(201);

    // captain creates voyage
    const voyage = await request(app).post('/voyages').set('Authorization', `Bearer ${captainToken}`).send({
      boatId: boat.body.boat.id,
      origin: 'Port A',
      destination: 'Port B',
      departureTime: new Date(Date.now() + 3600000).toISOString(),
      arrivalTime: new Date(Date.now() + 7200000).toISOString(),
      cargo: 'Electronics'
    });
    expect(voyage.statusCode).toBe(201);

    // captain cannot approve
    const capApprove = await request(app).put(`/voyages/${voyage.body.voyage.id}/approve`).set('Authorization', `Bearer ${captainToken}`).send();
    expect(capApprove.statusCode).toBe(403);

    // admin can approve
    const adminApprove = await request(app).put(`/voyages/${voyage.body.voyage.id}/approve`).set('Authorization', `Bearer ${adminToken}`).send();
    expect(adminApprove.statusCode).toBe(200);
    expect(adminApprove.body.voyage.status).toBe('approved');
  });
});
