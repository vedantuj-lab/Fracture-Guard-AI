import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  authService,
  AuthServiceError,
  isBackendConfigured,
  setInMemoryAccessToken,
} from '../services/authService';
import {
  AuthSession,
  AuthStatus,
  AuthUser,
  LoginCredentials,
  ROLE_DASHBOARD_ROUTES,
  UserRole,
} from '../types/auth';

interface AuthContextValue {
  status: AuthStatus;
  user: AuthUser | null;
  expiresAt: number | null;
  isBackendConfigured: boolean;
  login: (credentials: LoginCredentials) => Promise<AuthUser>;
  logout: (reason?: 'manual' | 'expired') => Promise<void>;
  enterPreviewSession: (role: UserRole) => AuthUser;
  triggerExpiredSessionPreview: () => void;
  getDashboardPathForUser: (role?: UserRole) => string;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const PREVIEW_USERS: Record<UserRole, AuthUser> = {
  MEDICAL_PROFESSIONAL: {
    id: 'preview-medical-01',
    fullName: 'Clinical Reviewer (Preview)',
    email: 'clinician.preview@fractureguard.local',
    role: 'MEDICAL_PROFESSIONAL',
    institution: 'Orthopedic Radiology Workspace',
    emailVerified: true,
    isPreviewSession: true,
  },
  RESEARCHER: {
    id: 'preview-research-01',
    fullName: 'Imaging Researcher (Preview)',
    email: 'researcher.preview@fractureguard.local',
    role: 'RESEARCHER',
    institution: 'Uncertainty & Calibration Lab',
    emailVerified: true,
    isPreviewSession: true,
  },
  ADMIN: {
    id: 'preview-admin-01',
    fullName: 'Platform Administrator (Preview)',
    email: 'admin.preview@fractureguard.local',
    role: 'ADMIN',
    institution: 'System Governance Console',
    emailVerified: true,
    isPreviewSession: true,
  },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('unauthenticated');
  const [session, setSession] = useState<AuthSession | null>(null);

  const logout = useCallback(async (reason: 'manual' | 'expired' = 'manual') => {
    await authService.logout();
    setSession(null);
    setStatus(reason === 'expired' ? 'expired' : 'unauthenticated');
  }, []);

  // Automatically enforce session expiration timer when authenticated
  useEffect(() => {
    if (status !== 'authenticated' || !session?.expiresAt) {
      return;
    }

    const remainingMs = session.expiresAt - Date.now();
    if (remainingMs <= 0) {
      void logout('expired');
      return;
    }

    const timerId = window.setTimeout(() => {
      void logout('expired');
    }, remainingMs);

    return () => window.clearTimeout(timerId);
  }, [status, session?.expiresAt, logout]);

  // Periodically verify token validity when connected to live FastAPI backend
  useEffect(() => {
    if (
      !isBackendConfigured ||
      status !== 'authenticated' ||
      session?.user.isPreviewSession
    ) {
      return;
    }

    const intervalId = window.setInterval(async () => {
      try {
        await authService.fetchCurrentUser();
      } catch (err) {
        if (err instanceof AuthServiceError && err.code === 'SESSION_EXPIRED') {
          await logout('expired');
        }
      }
    }, 5 * 60 * 1000);

    return () => window.clearInterval(intervalId);
  }, [status, session?.user.isPreviewSession, logout]);

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<AuthUser> => {
      const nextSession = await authService.login(credentials);
      setSession(nextSession);
      setStatus('authenticated');
      return nextSession.user;
    },
    []
  );

  /**
   * Development-only UI preview helper when VITE_API_BASE_URL is not configured.
   * Explicitly flagged via isPreviewSession so it is never presented as production auth.
   */
  const enterPreviewSession = useCallback((role: UserRole): AuthUser => {
    if (isBackendConfigured) {
      throw new AuthServiceError(
        'Preview sessions are disabled when a live FastAPI backend is configured.',
        'FORBIDDEN'
      );
    }
    const previewUser = PREVIEW_USERS[role];
    setInMemoryAccessToken(null);
    setSession({
      user: previewUser,
      accessToken: '',
      expiresAt: Date.now() + 30 * 60 * 1000,
      rememberMe: false,
    });
    setStatus('authenticated');
    return previewUser;
  }, []);

  const triggerExpiredSessionPreview = useCallback(() => {
    setInMemoryAccessToken(null);
    setSession(null);
    setStatus('expired');
  }, []);

  const getDashboardPathForUser = useCallback(
    (role?: UserRole): string => {
      const resolvedRole = role ?? session?.user.role;
      if (!resolvedRole) return '/login';
      return ROLE_DASHBOARD_ROUTES[resolvedRole];
    },
    [session?.user.role]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user: session?.user ?? null,
      expiresAt: session?.expiresAt ?? null,
      isBackendConfigured,
      login,
      logout,
      enterPreviewSession,
      triggerExpiredSessionPreview,
      getDashboardPathForUser,
    }),
    [
      status,
      session,
      login,
      logout,
      enterPreviewSession,
      triggerExpiredSessionPreview,
      getDashboardPathForUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
