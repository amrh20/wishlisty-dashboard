import { api } from './client';
import type {
  ApiSuccess,
  AuthUser,
  Health,
  Paged,
  ReportRow,
  Stats,
  UserDetail,
  UserRow,
} from './types';

export async function login(username: string, password: string) {
  const res = await api.post<{
    success: boolean;
    token: string;
    refreshToken: string;
    user: AuthUser;
  }>('/auth/login', { username, password });
  return res.data;
}

export async function getMe(): Promise<AuthUser> {
  // /auth/me wraps the user in `{ success, data: { user } }` — peek both shapes.
  const res = await api.get<{ success: boolean; data?: { user?: AuthUser } | AuthUser; user?: AuthUser }>(
    '/auth/me',
  );
  const data = res.data?.data as { user?: AuthUser } | AuthUser | undefined;
  if (data && 'role' in (data as AuthUser)) return data as AuthUser;
  if (data && 'user' in (data as { user?: AuthUser }) && (data as { user?: AuthUser }).user) {
    return (data as { user: AuthUser }).user;
  }
  if (res.data.user) return res.data.user;
  throw new Error('Unexpected /auth/me response');
}

export async function logout() {
  try {
    await api.post('/auth/logout');
  } catch {
    // Best-effort; even if the server call fails we clear local tokens.
  }
}

export async function getStats(): Promise<Stats> {
  const res = await api.get<ApiSuccess<Stats>>('/admin/stats');
  return res.data.data as Stats;
}

export async function getHealth(): Promise<Health> {
  const res = await api.get<ApiSuccess<Health>>('/admin/health');
  return res.data.data as Health;
}

export interface ListUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  banned?: 'true' | 'false';
  role?: 'user' | 'admin';
  verified?: 'true' | 'false';
}
export async function listUsers(params: ListUsersParams): Promise<Paged<UserRow>> {
  const res = await api.get<Paged<UserRow>>('/admin/users', { params });
  return res.data;
}

export async function getUser(id: string): Promise<UserDetail> {
  const res = await api.get<ApiSuccess<UserDetail>>(`/admin/users/${id}`);
  return res.data.data as UserDetail;
}

export async function setBan(id: string, banned: boolean, reason?: string) {
  const res = await api.patch<ApiSuccess<UserRow>>(`/admin/users/${id}/ban`, { banned, reason });
  return res.data;
}

export async function setRole(id: string, role: 'user' | 'admin') {
  const res = await api.patch<ApiSuccess<UserRow>>(`/admin/users/${id}/role`, { role });
  return res.data;
}

export async function deleteUser(id: string) {
  const res = await api.delete<ApiSuccess>(`/admin/users/${id}`);
  return res.data;
}

export interface ListReportsParams {
  page?: number;
  limit?: number;
  status?: 'open' | 'resolved' | 'dismissed';
}
export async function listReports(params: ListReportsParams): Promise<Paged<ReportRow>> {
  const res = await api.get<Paged<ReportRow>>('/admin/reports', { params });
  return res.data;
}

export async function updateReport(
  id: string,
  status: 'resolved' | 'dismissed',
  resolutionNote?: string,
) {
  const res = await api.patch<ApiSuccess<ReportRow>>(`/admin/reports/${id}`, {
    status,
    resolutionNote,
  });
  return res.data;
}
