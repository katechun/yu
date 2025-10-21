const request = require('supertest');
const app = require('../src/app');
const { initStore, getDb } = require('../src/store');

beforeAll(() => {
  initStore();
});

describe('Admin CRUD flows and KYC', () => {
  let adminToken;
  let captainToken;
  let captainId;

  test('admin login', async () => {
    const res = await request(app).post('/auth/login').send({ email: 'admin@example.com', password: 'adminpass' });
    expect(res.statusCode).toBe(200);
    adminToken = res.body.accessToken;
  });

  test('admin can create captain and list captains', async () => {
    const createRes = await request(app).post('/captains').set('Authorization', `Bearer ${adminToken}`).send({ email: 'cap3@example.com', password: 'cap3pass' });
    expect(createRes.statusCode).toBe(201);

    const listRes = await request(app).get('/captains').set('Authorization', `Bearer ${adminToken}`);
    expect(listRes.statusCode).toBe(200);
    const found = listRes.body.captains.find(c => c.email === 'cap3@example.com');
    expect(found).toBeTruthy();
    captainId = found.id;

    // login as that captain
    const capLogin = await request(app).post('/auth/login').send({ email: 'cap3@example.com', password: 'cap3pass' });
    expect(capLogin.statusCode).toBe(200);
    captainToken = capLogin.body.accessToken;
  });

  test('captain can CRUD own boat; admin can CRUD any boat', async () => {
    // captain creates boat
    const createBoat = await request(app).post('/boats').set('Authorization', `Bearer ${captainToken}`).send({ name: 'Captain Boat', registrationNumber: 'CB-1', capacity: 8 });
    expect(createBoat.statusCode).toBe(201);
    const boatId = createBoat.body.boat.id;

    // other captain cannot modify
    const regOther = await request(app).post('/auth/register').send({ email: 'cap-other@example.com', password: 'pass', role: 'captain' });
    const otherToken = regOther.body.accessToken;
    const otherTry = await request(app).put(`/boats/${boatId}`).set('Authorization', `Bearer ${otherToken}`).send({ name: 'Hacked' });
    expect(otherTry.statusCode).toBe(403);

    // admin can update
    const adminUpdate = await request(app).put(`/boats/${boatId}`).set('Authorization', `Bearer ${adminToken}`).send({ name: 'Admin Rename' });
    expect(adminUpdate.statusCode).toBe(200);
    expect(adminUpdate.body.boat.name).toBe('Admin Rename');

    // admin can delete
    const adminDelete = await request(app).delete(`/boats/${boatId}`).set('Authorization', `Bearer ${adminToken}`).send();
    expect(adminDelete.statusCode).toBe(204);
  });

  test('KYC submission and admin verification, plus token refresh carries claims', async () => {
    // captain submits KYC
    const kycRes = await request(app).put(`/captains/${captainId}`).set('Authorization', `Bearer ${captainToken}`).send({
      kyc: {
        fullName: 'Captain Three',
        dateOfBirth: '1980-01-01',
        address: { line1: '123 Ocean Ave', city: 'Harbor', state: 'CA', postalCode: '90210', country: 'USA' },
        idNumber: 'ABC12345',
        idDocRef: 'https://files.example.com/doc/abc',
        documents: ['https://files.example.com/doc/abc']
      }
    });
    expect(kycRes.statusCode).toBe(200);
    expect(kycRes.body.captain.kyc.status).toBe('pending');

    // admin verifies KYC
    const adminVerify = await request(app).put(`/captains/${captainId}`).set('Authorization', `Bearer ${adminToken}`).send({ kyc: { status: 'verified' } });
    expect(adminVerify.statusCode).toBe(200);
    expect(adminVerify.body.captain.kyc.status).toBe('verified');

    // login as captain and refresh token to see claims
    const capLogin = await request(app).post('/auth/login').send({ email: 'cap3@example.com', password: 'cap3pass' });
    const refreshToken = capLogin.body.refreshToken;
    const refresh = await request(app).post('/auth/refresh').send({ token: refreshToken });
    expect(refresh.statusCode).toBe(200);
    expect(refresh.body.claims.kycVerified).toBe(true);
  });

  test('Voyage approval workflow and audit logs', async () => {
    // captain boat
    const createBoat = await request(app).post('/boats').set('Authorization', `Bearer ${captainToken}`).send({ name: 'Voyager', registrationNumber: 'V-001', capacity: 5 });
    const boatId = createBoat.body.boat.id;
    // create voyage
    const voyage = await request(app).post('/voyages').set('Authorization', `Bearer ${captainToken}`).send({
      boatId,
      origin: 'Bay 1',
      destination: 'Bay 2',
      departureTime: new Date(Date.now() + 3600000).toISOString(),
      arrivalTime: new Date(Date.now() + 7200000).toISOString(),
      cargo: 'Food'
    });
    const voyageId = voyage.body.voyage.id;
    // approve
    const approve = await request(app).put(`/voyages/${voyageId}/approve`).set('Authorization', `Bearer ${adminToken}`).send();
    expect(approve.statusCode).toBe(200);
    // audit logs
    const logs = await request(app).get('/admin/audit').set('Authorization', `Bearer ${adminToken}`);
    expect(logs.statusCode).toBe(200);
    expect(Array.isArray(logs.body.logs)).toBe(true);
    const hasApprove = logs.body.logs.find(l => l.action === 'approve' && l.entity === 'voyage' && l.entityId === voyageId);
    expect(hasApprove).toBeTruthy();
  });
});
