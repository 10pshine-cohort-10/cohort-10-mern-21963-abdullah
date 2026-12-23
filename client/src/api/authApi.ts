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
  signUp(details: SignUpDetails): Promise<Session> {
    return apiRequest<Session>('/auth/signup', { method: 'POST', body: details });
  },

  logIn(credentials: Credentials): Promise<Session> {
    return apiRequest<Session>('/auth/login', { method: 'POST', body: credentials });
  },

  logOut(): Promise<void> {
    return apiRequest<void>('/auth/logout', { method: 'POST' });
  },

  me(): Promise<{ user: User }> {
    return apiRequest<{ user: User }>('/auth/me');
  },
};
