export type UserRole = 'MEDICAL_PROFESSIONAL' | 'RESEARCHER' | 'ADMIN';

export type AuthStatus =
  | 'loading'
  | 'authenticated'
  | 'unauthenticated'
  | 'expired';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  institution?: string;
  emailVerified: boolean;
  isPreviewSession?: boolean;
}

export interface AuthSession {
  user: AuthUser;
  accessToken: string;
  expiresAt: number; // Unix epoch ms
  rememberMe: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  role: Exclude<UserRole, 'ADMIN'>;
  institution: string;
}

export interface ResetPasswordPayload {
  token: string;
  newPassword: string;
}

export interface VerifyEmailPayload {
  token: string;
}

export interface ApiActionResult {
  success?: boolean;
  message: string;
  requiresEmailVerification?: boolean;
  data?: unknown;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  MEDICAL_PROFESSIONAL: 'Medical Professional',
  RESEARCHER: 'Researcher',
  ADMIN: 'Administrator',
};

export const ROLE_DASHBOARD_ROUTES: Record<UserRole, string> = {
  MEDICAL_PROFESSIONAL: '/professional/dashboard',
  RESEARCHER: '/researcher/dashboard',
  ADMIN: '/admin/dashboard',
};
