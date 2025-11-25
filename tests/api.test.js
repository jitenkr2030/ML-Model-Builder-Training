import request from 'supertest';
import app from '../src/index.js';

describe('API Endpoints', () => {
  test('GET /api/health should return health status', async () => {
    const response = await request(app)
      .get('/api/health')
      .expect(200);
    
    expect(response.body).toHaveProperty('status');
    expect(response.body.status).toBe('ok');
  });

  test('POST /api/auth/register should create user', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'testpassword123',
      full_name: 'Test User'
    };

    const response = await request(app)
      .post('/api/auth/register')
      .send(userData)
      .expect(201);

    expect(response.body).toHaveProperty('message');
    expect(response.body.message).toBe('User registered successfully');
  });
});