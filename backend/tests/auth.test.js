import request from 'supertest';
import app from '../src/app.js';
import { jest } from '@jest/globals';

process.env.DATABASE_URL = 'postgresql://localhost:5432/test';

const authServiceMock = {
  register: jest.fn(),
  login: jest.fn(),
};

jest.unstable_mockModule('../src/controllers/auth.controller.js', () => ({
  AuthController: {
    register: async (req, res) => {
      const result = await authServiceMock.register(req.body);
      res.status(201).json(result);
    },
    login: async (req, res) => {
      const result = await authServiceMock.login(req.body);
      res.status(200).json(result);
    },
  },
}));

describe('Auth API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('registers a new user', async () => {
    authServiceMock.register.mockResolvedValue({ message: 'Registration successful', user: { email: 'test@example.com' } });

    const response = await request(app).post('/api/auth/register').send({
      email: 'test@example.com',
      password: 'password123',
      fullName: 'Test User',
    });

    expect(response.status).toBe(201);
    expect(response.body.message).toContain('Registration successful');
  });

  it('logs in an existing user', async () => {
    authServiceMock.login.mockResolvedValue({ accessToken: 'token', user: { email: 'test@example.com' } });

    const response = await request(app).post('/api/auth/login').send({
      email: 'test@example.com',
      password: 'password123',
    });

    expect(response.status).toBe(200);
    expect(response.body.accessToken).toBeDefined();
    expect(response.body.user.email).toBe('test@example.com');
  });
});
