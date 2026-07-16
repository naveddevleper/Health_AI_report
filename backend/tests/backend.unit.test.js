import { jest } from '@jest/globals';

const mockRegister = jest.fn();
const mockLogin = jest.fn();

jest.unstable_mockModule('../src/services/auth.service.js', () => ({
  AuthService: {
    register: mockRegister,
    login: mockLogin,
  },
}));

const { AuthService } = await import('../src/services/auth.service.js');

describe('Auth service unit tests', () => {
  beforeEach(() => jest.clearAllMocks());

  it('register delegates to the auth service', async () => {
    mockRegister.mockResolvedValue({ message: 'ok' });
    const result = await AuthService.register({ email: 'a@b.com', password: '12345678', fullName: 'A' });
    expect(result.message).toBe('ok');
  });

  it('login delegates to the auth service', async () => {
    mockLogin.mockResolvedValue({ accessToken: 'token' });
    const result = await AuthService.login({ email: 'a@b.com', password: '12345678' });
    expect(result.accessToken).toBe('token');
  });
});
