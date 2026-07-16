import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';
import { AuthProvider } from '../context/AuthContext';

vi.mock('../services/api', () => ({
  default: {
    post: vi.fn().mockResolvedValue({ data: { user: { role: 'PATIENT' }, accessToken: 'token' } }),
  },
}));

describe('LoginPage', () => {
  it('renders the sign-in form and allows submission', async () => {
    render(
      <AuthProvider>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText(/welcome back/i)).toBeInTheDocument();

    await userEvent.type(screen.getByPlaceholderText(/email/i), 'user@example.com');
    await userEvent.type(screen.getByPlaceholderText(/password/i), 'password123');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText(/welcome back/i)).toBeInTheDocument();
  });
});
