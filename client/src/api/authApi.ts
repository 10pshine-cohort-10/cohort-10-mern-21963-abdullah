import { apiRequest } from './client';

export interface User {
  id: number;
  email: string;
  displayName: string;
}

export interface Session {
  token: string;
  user: User;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface SignUpDetails extends Credentials {
  displayName: string;
}

export const authApi = {
  signUp: (body: SignUpDetails) => apiRequest<Session>('/auth/signup', { method: 'POST', body }),
  logIn: (body: Credentials) => apiRequest<Session>('/auth/login', { method: 'POST', body }),
  logOut: () => apiRequest<void>('/auth/logout', { method: 'POST' }),
  me: () => apiRequest<{ user: User }>('/auth/me'),
};
