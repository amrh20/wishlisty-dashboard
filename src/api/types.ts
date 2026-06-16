// Shapes returned by the backend's /api/admin/* and /api/auth/* endpoints.

export interface AuthUser {
  _id: string;
  id?: string;
  fullName: string;
  username: string;
  handle?: string;
  email?: string;
  phone?: string;
  role: 'user' | 'admin';
  isBanned?: boolean;
  isVerified?: boolean;
  profileImage?: string;
}

export interface Stats {
  users: {
    total: number;
    verified: number;
    banned: number;
    signupsToday: number;
    signupsThisWeek: number;
  };
  content: { wishlists: number; items: number; itemsReceived: number };
  events: { total: number; upcoming: number };
  reservations: { active: number };
  notifications: { total: number; unread: number };
  reports: { open: number };
}

export interface Health {
  uptimeSeconds: number;
  nodeEnv: string;
  mongo: { state: string; pingOk: boolean; pingMs: number | null };
  firebase: { messaging: boolean };
  memory: { rssMb: number; heapUsedMb: number; heapTotalMb: number };
}

export interface UserRow {
  _id: string;
  fullName: string;
  username: string;
  handle?: string;
  email?: string;
  phone?: string;
  role: 'user' | 'admin';
  isBanned: boolean;
  bannedAt?: string | null;
  isVerified: boolean;
  createdAt: string;
}

export interface UserDetail extends UserRow {
  banReason?: string | null;
  profileImage?: string | null;
  verificationMethod?: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paged<T> {
  success: true;
  data: T[];
  pagination: Pagination;
}

export interface ReportPopulatedUser {
  _id: string;
  fullName: string;
  username: string;
  profileImage?: string;
  isBanned?: boolean;
}

export interface ReportRow {
  _id: string;
  reporter: ReportPopulatedUser | null;
  reported: ReportPopulatedUser | null;
  reason: string;
  status: 'open' | 'resolved' | 'dismissed';
  resolutionNote?: string;
  resolvedBy?: { _id: string; fullName: string } | null;
  resolvedAt?: string | null;
  createdAt: string;
}

export interface ApiSuccess<T = unknown> {
  success: true;
  message?: string;
  data?: T;
}
