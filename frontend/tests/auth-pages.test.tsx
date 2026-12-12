import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError } from 'axios';
import { LoginPage } from '../src/pages/LoginPage';
import { RegisterPage } from '../src/pages/RegisterPage';
import { makeAuth, renderPage } from './render';
import { makeUser } from './fixtures';

jest.mock('sonner', () => ({ toast: { success: jest.fn(), error: jest.fn() } }));

const apiError = (status: number, message: string) =>
  new AxiosError('fail', 'ERR', undefined, undefined, {
    status,
    data: { success: false, error: { code: 'X', message } },
    statusText: '',
    headers: {},
    config: {} as never,
  });

describe('LoginPage', () => {
  it('shows validation messages and does not call the API for an empty form', async () => {
    const auth = makeAuth(null);
    renderPage(<LoginPage />, { auth });
    await userEvent.click(screen.getByRole('button', { name: /^sign in$/i }));
    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('Enter your password')).toBeInTheDocument();
    expect(auth.login).not.toHaveBeenCalled();
  });

  it('signs in with the entered credentials and moves on', async () => {
    const auth = makeAuth(null, { login: jest.fn().mockResolvedValue(makeUser()) });
    renderPage(<LoginPage />, { auth, route: '/login', path: '/login' });
    await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'Str0ngPassw0rd!');
    await userEvent.click(screen.getByRole('button', { name: /^sign in$/i }));
    await waitFor(() =>
      expect(auth.login).toHaveBeenCalledWith({
        email: 'asha@example.com',
        password: 'Str0ngPassw0rd!',
      }),
    );
    expect(await screen.findByTestId('location')).toHaveTextContent('/events');
  });

  it('sends admins to the back office', async () => {
    const auth = makeAuth(null, {
      login: jest.fn().mockResolvedValue(makeUser({ role: 'ADMIN' })),
    });
    renderPage(<LoginPage />, { auth, route: '/login', path: '/login' });
    await userEvent.type(screen.getByLabelText('Email'), 'admin@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'Str0ngPassw0rd!');
    await userEvent.click(screen.getByRole('button', { name: /^sign in$/i }));
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/admin'));
  });

  it('redirects an already signed-in admin straight to the back office (regression)', async () => {
    renderPage(<LoginPage />, {
      auth: makeAuth(makeUser({ role: 'ADMIN' })),
      route: '/login',
      path: '/login',
    });
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/admin'));
  });

  it('redirects an already signed-in user to events', async () => {
    renderPage(<LoginPage />, { auth: makeAuth(makeUser()), route: '/login', path: '/login' });
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/events'));
  });

  it('shows the server error for wrong credentials and stays on the page', async () => {
    const auth = makeAuth(null, {
      login: jest.fn().mockRejectedValue(apiError(401, 'Invalid email or password')),
    });
    renderPage(<LoginPage />, { auth, route: '/login', path: '/login' });
    await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'wrong-password');
    await userEvent.click(screen.getByRole('button', { name: /^sign in$/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
    expect(screen.getByTestId('location')).toHaveTextContent('/login');
  });

  it('toggles password visibility', async () => {
    renderPage(<LoginPage />);
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: /show password/i }));
    expect(input).toHaveAttribute('type', 'text');
  });
});

describe('RegisterPage', () => {
  async function fill(over: { password?: string; confirm?: string } = {}) {
    await userEvent.type(screen.getByLabelText('Full name'), 'Asha Rao');
    await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com');
    await userEvent.type(screen.getByLabelText('Password'), over.password ?? 'Str0ngPassw0rd!');
    await userEvent.type(
      screen.getByLabelText('Confirm password'),
      over.confirm ?? over.password ?? 'Str0ngPassw0rd!',
    );
  }

  it('requires matching passwords', async () => {
    const auth = makeAuth(null);
    renderPage(<RegisterPage />, { auth });
    await fill({ confirm: 'Different1Password' });
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument();
    expect(auth.register).not.toHaveBeenCalled();
  });

  it('rejects a weak password and live-updates the requirement checklist', async () => {
    const auth = makeAuth(null);
    renderPage(<RegisterPage />, { auth });
    await userEvent.type(screen.getByLabelText('Password'), 'alllowercase');
    const list = screen.getByRole('list', { name: /password requirements/i });
    expect(list).toHaveTextContent(/One lowercase letter \(met\)/);
    expect(list).toHaveTextContent(/One uppercase letter \(not met yet\)/);
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(await screen.findByText('Add an uppercase letter')).toBeInTheDocument();
    expect(auth.register).not.toHaveBeenCalled();
  });

  it('registers with name, email and password only (never the confirmation)', async () => {
    const auth = makeAuth(null, { register: jest.fn().mockResolvedValue(makeUser()) });
    renderPage(<RegisterPage />, { auth, route: '/register', path: '/register' });
    await fill();
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));
    await waitFor(() =>
      expect(auth.register).toHaveBeenCalledWith({
        fullName: 'Asha Rao',
        email: 'asha@example.com',
        password: 'Str0ngPassw0rd!',
      }),
    );
  });

  it('shows a clear message when the email is already registered', async () => {
    const auth = makeAuth(null, {
      register: jest
        .fn()
        .mockRejectedValue(apiError(409, 'An account with this email already exists')),
    });
    renderPage(<RegisterPage />, { auth });
    await fill();
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('already exists');
  });
});
