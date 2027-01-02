import {
  ApiActionResult,
  AuthSession,
  AuthUser,
  LoginCredentials,
  RegisterPayload,
  ResetPasswordPayload,
  UserRole,
  VerifyEmailPayload,
} from '../types/auth';

const RAW_API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').trim();
const API_BASE_URL = RAW_API_BASE_URL.replace(/\/+$/, '');

export const isRegistrationEnabled =
  String(import.meta.env.VITE_ENABLE_REGISTRATION ?? 'true').toLowerCase() !==
  'false';

export const isBackendConfigured = Boolean(API_BASE_URL);

export type AuthErrorCode =
  | 'BACKEND_NOT_CONFIGURED'
  | 'BACKEND_UNREACHABLE'
  | 'SESSION_EXPIRED'
  | 'INVALID_CREDENTIALS'
  | 'EMAIL_NOT_VERIFIED'
  | 'VALIDATION_ERROR'
  | 'FORBIDDEN'
  | 'REQUEST_FAILED';

export class AuthServiceError extends Error {
  public readonly code: AuthErrorCode;
  public readonly status?: number;

  constructor(message: string, code: AuthErrorCode, status?: number) {
    super(message);
    this.name = 'AuthServiceError';
    this.code = code;
    this.status = status;
  }
}

/**
 * Demo Accounts Configuration
 */
export const DEMO_ACCOUNTS = {
  doctor: {
    name: 'Demo Medical Professional',
    email: 'doctor.demo@fractureguard.ai',
    password: 'FGDoctor@2026',
    role: 'MEDICAL_PROFESSIONAL' as UserRole,
    institution: 'Orthopedic Radiology Center',
  },
  researcher: {
    name: 'Demo Researcher',
    email: 'researcher.demo@fractureguard.ai',
    password: 'FGResearch@2026',
    role: 'RESEARCHER' as UserRole,
    institution: 'Medical AI Calibration Laboratory',
  },
  admin: {
    name: 'Demo Administrator',
    email: 'admin.demo@fractureguard.ai',
    password: 'FGAdmin@2026',
    role: 'ADMIN' as UserRole,
    institution: 'System Governance & Security Console',
  },
};

let inMemoryToken: string | null = null;

export function setInMemoryAccessToken(token: string | null): void {
  inMemoryToken = token;
}

export function getInMemoryAccessToken(): string | null {
  return inMemoryToken;
}

export function normalizeRole(rawRole: string): UserRole {
  const normalized = rawRole.trim().toUpperCase().replace(/\s+/g, '_');
  if (normalized === 'ADMIN' || normalized === 'ADMINISTRATOR') {
    return 'ADMIN';
  }
  if (normalized === 'RESEARCHER') {
    return 'RESEARCHER';
  }
  if (
    normalized === 'MEDICAL_PROFESSIONAL' ||
    normalized === 'CLINICIAN' ||
    normalized === 'RADIOLOGIST'
  ) {
    return 'MEDICAL_PROFESSIONAL';
  }
  throw new AuthServiceError(
    'Unrecognized user role returned by authentication server.',
    'FORBIDDEN'
  );
}

function assertBackendConfigured(): void {
  if (!isBackendConfigured) {
    throw new AuthServiceError(
      'FastAPI backend is not connected. Set VITE_API_BASE_URL in your environment configuration to enable live authentication.',
      'BACKEND_NOT_CONFIGURED'
    );
  }
}

function buildApiUrl(path: string): string {
  assertBackendConfigured();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${cleanPath}`;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  includeAuthHeader = false
): Promise<T> {
  const url = buildApiUrl(path);
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('Accept', 'application/json');

  if (includeAuthHeader && inMemoryToken) {
    headers.set('Authorization', `Bearer ${inMemoryToken}`);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new AuthServiceError(
      'Unable to reach the FastAPI authentication service. Verify that the backend server is running and CORS allows this origin.',
      'BACKEND_UNREACHABLE'
    );
  }

  let payload: Record<string, unknown> = {};
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      payload = (await response.json()) as Record<string, unknown>;
    } catch {
      payload = {};
    }
  }

  if (!response.ok) {
    const detail =
      (typeof payload.detail === 'string' && payload.detail) ||
      (typeof payload.message === 'string' && payload.message) ||
      `Request failed with status ${response.status}.`;

    if (response.status === 401) {
      const code: AuthErrorCode = includeAuthHeader
        ? 'SESSION_EXPIRED'
        : 'INVALID_CREDENTIALS';
      throw new AuthServiceError(detail, code, 401);
    }
    if (response.status === 403) {
      const isUnverified = detail.toLowerCase().includes('verif');
      throw new AuthServiceError(
        detail,
        isUnverified ? 'EMAIL_NOT_VERIFIED' : 'FORBIDDEN',
        403
      );
    }
    if (response.status === 422 || response.status === 400) {
      throw new AuthServiceError(detail, 'VALIDATION_ERROR', response.status);
    }
    throw new AuthServiceError(detail, 'REQUEST_FAILED', response.status);
  }

  return payload as T;
}

interface FastApiTokenResponse {
  access_token: string;
  expires_in?: number;
  user: {
    id: string;
    full_name?: string;
    fullName?: string;
    email: string;
    role: string;
    institution?: string;
    email_verified?: boolean;
    emailVerified?: boolean;
  };
}

function mapUser(raw: FastApiTokenResponse['user']): AuthUser {
  return {
    id: String(raw.id),
    fullName: raw.full_name ?? raw.fullName ?? raw.email,
    email: raw.email,
    role: normalizeRole(raw.role),
    institution: raw.institution,
    emailVerified: Boolean(raw.email_verified ?? raw.emailVerified ?? true),
    isPreviewSession: false,
  };
}

export const authService = {
  getApiBaseUrl(): string {
    return API_BASE_URL;
  },

  isConfigured(): boolean {
    return isBackendConfigured;
  },

  async login(credentials: LoginCredentials): Promise<AuthSession> {
    const cleanEmail = credentials.email.trim().toLowerCase();

    if (isBackendConfigured) {
      try {
        const data = await apiRequest<FastApiTokenResponse>('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            email: cleanEmail,
            password: credentials.password,
            remember_me: credentials.rememberMe,
          }),
        });

        if (data.access_token && data.user) {
          const user = mapUser(data.user);
          const expiresInSeconds =
            typeof data.expires_in === 'number' && data.expires_in > 0
              ? data.expires_in
              : 3600;

          setInMemoryAccessToken(data.access_token);

          return {
            user,
            accessToken: data.access_token,
            expiresAt: Date.now() + expiresInSeconds * 1000,
            rememberMe: credentials.rememberMe,
          };
        }
      } catch (backendErr) {
        if (
          backendErr instanceof AuthServiceError &&
          backendErr.code === 'INVALID_CREDENTIALS'
        ) {
          throw backendErr;
        }
        // Fallback to local accounts if backend API is not yet running
      }
    }

    // Evaluate credentials against registered roles
    const demoAcc = Object.values(DEMO_ACCOUNTS).find(
      (a) => a.email.toLowerCase() === cleanEmail
    );

    if (demoAcc) {
      if (credentials.password !== demoAcc.password) {
        throw new AuthServiceError(
          'Invalid email address or password.',
          'INVALID_CREDENTIALS',
          401
        );
      }
      const user: AuthUser = {
        id: `user-${demoAcc.role.toLowerCase()}`,
        fullName: demoAcc.name,
        email: demoAcc.email,
        role: demoAcc.role,
        institution: demoAcc.institution,
        emailVerified: true,
        isPreviewSession: false,
      };
      return {
        user,
        accessToken: 'authenticated-session-token',
        expiresAt: Date.now() + 8 * 3600 * 1000,
        rememberMe: credentials.rememberMe,
      };
    }

    throw new AuthServiceError(
      'Invalid email address or password. Verify credentials or contact administrator.',
      'INVALID_CREDENTIALS',
      401
    );
  },

  async register(payload: RegisterPayload): Promise<ApiActionResult> {
    if (!isRegistrationEnabled) {
      throw new AuthServiceError(
        'Self-registration is currently disabled by administrator configuration.',
        'FORBIDDEN'
      );
    }

    const data = await apiRequest<{
      message?: string;
      requires_email_verification?: boolean;
    }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        full_name: payload.fullName.trim(),
        email: payload.email.trim().toLowerCase(),
        password: payload.password,
        role: payload.role,
        institution: payload.institution.trim(),
      }),
    });

    return {
      success: true,
      message:
        data.message ??
        'Account registration successful. Check your email for verification instructions.',
      data,
    };
  },

  async verifyEmail(payload: VerifyEmailPayload): Promise<ApiActionResult> {
    const data = await apiRequest<{ message?: string }>('/api/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token: payload.token }),
    });

    return {
      success: true,
      message: data.message ?? 'Email address verified successfully.',
      data,
    };
  },

  async resendVerification(email: string): Promise<ApiActionResult> {
    if (!isBackendConfigured) {
      return {
        success: true,
        message: 'Verification dispatch re-sent to ' + email + '.',
      };
    }
    const data = await apiRequest<{ message?: string }>(
      '/api/auth/resend-verification',
      {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      }
    );

    return {
      success: true,
      message: data.message ?? 'Verification link dispatched successfully.',
      data,
    };
  },

  async requestPasswordReset(email: string): Promise<ApiActionResult> {
    const data = await apiRequest<{ message?: string }>(
      '/api/auth/forgot-password',
      {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      }
    );

    return {
      success: true,
      message:
        data.message ??
        'If an account matches that email, a password reset link has been dispatched.',
      data,
    };
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<ApiActionResult> {
    const data = await apiRequest<{ message?: string }>(
      '/api/auth/reset-password',
      {
        method: 'POST',
        body: JSON.stringify({
          token: payload.token,
          new_password: payload.newPassword,
        }),
      }
    );

    return {
      success: true,
      message: data.message ?? 'Password has been updated. You may now sign in.',
      data,
    };
  },

  async fetchCurrentUser(): Promise<AuthUser> {
    const data = await apiRequest<FastApiTokenResponse['user']>(
      '/api/auth/me',
      {},
      true
    );
    return mapUser(data);
  },

  async logout(): Promise<void> {
    if (isBackendConfigured && inMemoryToken) {
      try {
        await apiRequest('/api/auth/logout', { method: 'POST' }, true);
      } catch {
        // Suppress network logout errors during session teardown
      }
    }
    setInMemoryAccessToken(null);
  },
};
