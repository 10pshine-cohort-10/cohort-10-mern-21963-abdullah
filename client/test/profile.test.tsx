import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../src/App';
import { authApi } from '../src/api/authApi';
import { apiRequest } from '../src/api/client';
import { tokenStorage } from '../src/api/tokenStorage';
import { AuthProvider } from '../src/auth/AuthContext';

const user = { id: 1, email: 'ada@example.com', displayName: 'Ada' };

async function renderProfile(): Promise<void> {
  tokenStorage.set('abc');
  jest.spyOn(authApi, 'me').mockResolvedValue({ user });
  render(
    <MemoryRouter initialEntries={['/profile']}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );
  await screen.findByText('ada@example.com');
}

describe('profile and session', () => {
  afterEach(() => jest.restoreAllMocks());

  it('logs out and returns to the login page', async () => {
    const logOut = jest.spyOn(authApi, 'logOut').mockResolvedValue();
    await renderProfile();

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }));

    expect(logOut).toHaveBeenCalled();
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    expect(tokenStorage.get()).toBeNull();
  });

  it('ends the session when the server rejects the token', async () => {
    await renderProfile();
    window.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({}),
    });

    await expect(apiRequest('/notes')).rejects.toThrow();

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
  });
});
