import { api } from './api';
import type { LoginPayload, LoginResult, RegisterPayload, User } from '../types/auth.types';

export const authService = {
  async register(payload: RegisterPayload): Promise<User> {
    return (await api.post('/auth/register', payload)).data.data.user;
  },
  async login(payload: LoginPayload): Promise<LoginResult> {
    return (await api.post('/auth/login', payload)).data.data;
  },
  async me(): Promise<User> {
    return (await api.get('/auth/me')).data.data.user;
  },
};
