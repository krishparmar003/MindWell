import api from './api'
import type { AuthUser } from '../store/authStore'

export async function register(email: string, password: string, full_name: string): Promise<AuthUser> {
  const { data } = await api.post('/auth/register', { email, password, full_name })
  return data
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const { data } = await api.post('/auth/login', { email, password })
  return data
}
