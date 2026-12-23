import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../src/App';
import { authApi } from '../src/api/authApi';
import { ApiError } from '../src/api/client';
import { noteApi } from '../src/api/noteApi';
import { tokenStorage } from '../src/api/tokenStorage';
import { AuthProvider } from '../src/auth/AuthContext';

function renderAt(path: string): void {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );
}

async function submitLogin(): Promise<void> {
  await userEvent.type(screen.getByLabelText('Email'), 'ada@example.com');
  await userEvent.type(screen.getByLabelText('Password'), 'correct-horse');
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
}

describe('authentication screens', () => {
  beforeEach(() => tokenStorage.clear());
  afterEach(() => jest.restoreAllMocks());

  it('redirects signed-out visitors to the login page', () => {
    renderAt('/');

    expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument();
  });

  it('logs in, stores the token, and opens the app', async () => {
    jest.spyOn(authApi, 'logIn').mockResolvedValue({
      token: 'abc',
      user: { id: 1, email: 'ada@example.com', displayName: 'Ada' },
    });
    jest.spyOn(noteApi, 'list').mockResolvedValue({ notes: [] });
    renderAt('/login');

    await submitLogin();

    expect(await screen.findByRole('heading', { name: 'Notes' })).toBeInTheDocument();
    expect(tokenStorage.get()).toBe('abc');
  });

  it('shows the server error when login fails', async () => {
    jest
      .spyOn(authApi, 'logIn')
      .mockRejectedValue(new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password'));
    renderAt('/login');

    await submitLogin();

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });

  it('signs up with the entered details', async () => {
    const signUp = jest.spyOn(authApi, 'signUp').mockResolvedValue({
      token: 'new-token',
      user: { id: 2, email: 'grace@example.com', displayName: 'Grace' },
    });
    jest.spyOn(noteApi, 'list').mockResolvedValue({ notes: [] });
    renderAt('/signup');

    await userEvent.type(screen.getByLabelText('Name'), 'Grace');
    await userEvent.type(screen.getByLabelText('Email'), 'grace@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'correct-horse');
    await userEvent.click(screen.getByRole('button', { name: 'Sign up' }));

    expect(signUp).toHaveBeenCalledWith({
      displayName: 'Grace',
      email: 'grace@example.com',
      password: 'correct-horse',
    });
    expect(await screen.findByRole('heading', { name: 'Notes' })).toBeInTheDocument();
  });
});
