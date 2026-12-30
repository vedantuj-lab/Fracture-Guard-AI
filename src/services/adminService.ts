import {
  AccountStatus,
  AdminDashboardData,
  AdminOverviewSummary,
  AdminUserRecord,
  HealthState,
  SecuritySettingsState,
  ServiceHealthItem,
} from '../types/admin';
import { UserRole } from '../types/auth';
import { AuthServiceError, isBackendConfigured, normalizeRole } from './authService';
import { authorizedApiFetch } from './apiClient';
import { modelService } from './modelService';

export const EMPTY_ADMIN_SUMMARY: AdminOverviewSummary = {
  registeredUsers: null,
  activeUsers: null,
  totalAnalyses: null,
  failedProcessingRequests: null,
  activeModelVersions: null,
};

export const UNKNOWN_HEALTH_SERVICES: ServiceHealthItem[] = [
  {
    service: 'API Health',
    state: 'UNKNOWN',
    detail: 'Awaiting FastAPI /api/health telemetry (VITE_API_BASE_URL)',
  },
  {
    service: 'Backend Health',
    state: 'UNKNOWN',
    detail: 'Awaiting FastAPI /api/admin/system-health worker telemetry',
  },
  {
    service: 'Database Health',
    state: 'UNKNOWN',
    detail: 'Awaiting FastAPI database probe',
  },
  {
    service: 'Inference Service Health',
    state: 'UNKNOWN',
    detail: 'Awaiting FastAPI model inference probe',
  },
];

export const DEFAULT_SECURITY_SETTINGS: SecuritySettingsState = {
  sessionTimeoutMinutes: 60,
  maxFailedLoginAttempts: 5,
  requireEmailVerification: true,
  enforceStrictPhiIsolation: true,
};

function numOrNull(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

function normalizeHealthState(raw: unknown): HealthState {
  const s = String(raw ?? '').toUpperCase().trim();
  if (s === 'HEALTHY' || s === 'OK' || s === 'UP') return 'HEALTHY';
  if (s === 'DEGRADED' || s === 'WARNING') return 'DEGRADED';
  if (s === 'DOWN' || s === 'ERROR' || s === 'UNHEALTHY') return 'DOWN';
  return 'UNKNOWN';
}

function mapAdminUser(raw: Record<string, unknown>): AdminUserRecord {
  let role: UserRole = 'MEDICAL_PROFESSIONAL';
  try {
    role = normalizeRole(String(raw.role ?? 'MEDICAL_PROFESSIONAL'));
  } catch {
    role = 'MEDICAL_PROFESSIONAL';
  }
  const rawStatus = String(raw.status ?? 'ACTIVE').toUpperCase();
  const status: AccountStatus =
    rawStatus === 'DISABLED'
      ? 'DISABLED'
      : rawStatus.includes('PENDING')
        ? 'PENDING_VERIFICATION'
        : 'ACTIVE';

  return {
    id: String(raw.id ?? ''),
    fullName: String(raw.full_name ?? raw.fullName ?? raw.email ?? 'User'),
    email: String(raw.email ?? ''),
    role,
    institution:
      typeof raw.institution === 'string' ? raw.institution : undefined,
    status,
    emailVerified: Boolean(raw.email_verified ?? raw.emailVerified ?? true),
    lastActiveAt:
      typeof (raw.last_active_at ?? raw.lastActiveAt) === 'string'
        ? String(raw.last_active_at ?? raw.lastActiveAt)
        : null,
  };
}

export const adminService = {
  isConfigured(): boolean {
    return isBackendConfigured;
  },

  async getDashboardData(): Promise<AdminDashboardData> {
    if (!isBackendConfigured) {
      return {
        summary: EMPTY_ADMIN_SUMMARY,
        users: [],
        models: [],
        analysisMetadata: [],
        healthServices: UNKNOWN_HEALTH_SERVICES,
        storage: {
          usedBytes: null,
          totalBytes: null,
          radiographBucketStatus: 'Awaiting backend connection',
          modelArtifactsStatus: 'Awaiting backend connection',
        },
        auditLogs: [],
        loginActivity: [],
        failedAttempts: [],
        securitySettings: DEFAULT_SECURITY_SETTINGS,
        lastSyncedAt: null,
      };
    }

    const adminOptions = {
      forbiddenMessage:
        'Administrator permissions enforced on the server denied access.',
    };

    const [usersPayload, healthPayload, apiHealth, modelDetails] =
      await Promise.all([
        authorizedApiFetch<
          Record<string, unknown> | Array<Record<string, unknown>>
        >('/api/admin/users', {}, adminOptions),
        authorizedApiFetch<Record<string, unknown>>(
          '/api/admin/system-health',
          {},
          adminOptions
        ).catch((err) => {
          if (
            err instanceof AuthServiceError &&
            (err.code === 'SESSION_EXPIRED' || err.code === 'FORBIDDEN')
          ) {
            throw err;
          }
          return {} as Record<string, unknown>;
        }),
        modelService.checkApiHealth().catch(() => null),
        modelService.listModels().catch(() => []),
      ]);

    const rawUserList = Array.isArray(usersPayload)
      ? usersPayload
      : Array.isArray(usersPayload.users ?? usersPayload.items)
        ? ((usersPayload.users ?? usersPayload.items) as Array<
            Record<string, unknown>
          >)
        : [];
    const users = rawUserList.map(mapAdminUser);

    const rawSummary = (healthPayload.summary ?? {}) as Record<
      string,
      unknown
    >;
    const summary: AdminOverviewSummary = {
      registeredUsers: numOrNull(
        rawSummary.registered_users ??
          rawSummary.registeredUsers ??
          users.length
      ),
      activeUsers: numOrNull(
        rawSummary.active_users ??
          rawSummary.activeUsers ??
          users.filter((u) => u.status === 'ACTIVE').length
      ),
      totalAnalyses: numOrNull(
        rawSummary.total_analyses ?? rawSummary.totalAnalyses
      ),
      failedProcessingRequests: numOrNull(
        rawSummary.failed_processing_requests ??
          rawSummary.failedProcessingRequests
      ),
      activeModelVersions: numOrNull(
        rawSummary.active_model_versions ??
          rawSummary.activeModelVersions ??
          (modelDetails.length > 0 ? modelDetails.length : null)
      ),
    };

    const rawServices =
      healthPayload.health_services ?? healthPayload.healthServices;
    let healthServices: ServiceHealthItem[] = Array.isArray(rawServices)
      ? (rawServices as ServiceHealthItem[])
      : [
          {
            service: 'API Health',
            state: apiHealth
              ? normalizeHealthState(apiHealth.status)
              : 'UNKNOWN',
            detail: apiHealth
              ? apiHealth.detail
              : 'Unable to probe /api/health',
            checkedAt: apiHealth?.checkedAt ?? null,
          },
          {
            service: 'Backend Health',
            state: normalizeHealthState(
              healthPayload.backend_health ?? healthPayload.backendHealth
            ),
            detail: String(
              healthPayload.backend_detail ??
                'Telemetry via /api/admin/system-health'
            ),
            checkedAt:
              typeof healthPayload.checked_at === 'string'
                ? healthPayload.checked_at
                : null,
          },
          {
            service: 'Database Health',
            state: normalizeHealthState(
              healthPayload.database_health ?? healthPayload.databaseHealth
            ),
            detail: String(
              healthPayload.database_detail ??
                'Database probe via /api/admin/system-health'
            ),
            checkedAt:
              typeof healthPayload.checked_at === 'string'
                ? healthPayload.checked_at
                : null,
          },
          {
            service: 'Inference Service Health',
            state: normalizeHealthState(
              healthPayload.inference_health ?? healthPayload.inferenceHealth
            ),
            detail: String(
              healthPayload.inference_detail ??
                'Inference service probe via /api/admin/system-health'
            ),
            checkedAt:
              typeof healthPayload.checked_at === 'string'
                ? healthPayload.checked_at
                : null,
          },
        ];

    // If /api/health succeeded while /api/admin/system-health omitted API Health
    if (apiHealth && healthServices[0]?.state === 'UNKNOWN') {
      healthServices = healthServices.map((svc) =>
        svc.service === 'API Health'
          ? {
              ...svc,
              state: normalizeHealthState(apiHealth.status),
              detail: apiHealth.detail,
              checkedAt: apiHealth.checkedAt,
            }
          : svc
      );
    }

    const loginActivity = Array.isArray(
      healthPayload.login_activity ?? healthPayload.loginActivity
    )
      ? ((healthPayload.login_activity ??
          healthPayload.loginActivity) as AdminDashboardData['loginActivity'])
      : [];

    const failedAttempts = Array.isArray(
      healthPayload.failed_attempts ?? healthPayload.failedAttempts
    )
      ? ((healthPayload.failed_attempts ??
          healthPayload.failedAttempts) as AdminDashboardData['failedAttempts'])
      : loginActivity.filter((item) => item.outcome !== 'SUCCESS');

    const rawModels = Array.isArray(healthPayload.models)
      ? (healthPayload.models as AdminDashboardData['models'])
      : modelService.toAdminModelRecords(modelDetails);

    return {
      summary,
      users,
      models: rawModels,
      analysisMetadata: Array.isArray(
        healthPayload.analysis_metadata ?? healthPayload.analysisMetadata
      )
        ? ((healthPayload.analysis_metadata ??
            healthPayload.analysisMetadata) as AdminDashboardData['analysisMetadata'])
        : [],
      healthServices,
      storage: (healthPayload.storage as AdminDashboardData['storage']) ?? {
        usedBytes: null,
        totalBytes: null,
        radiographBucketStatus: 'Not reported by backend',
        modelArtifactsStatus: 'Not reported by backend',
      },
      auditLogs: Array.isArray(
        healthPayload.audit_logs ?? healthPayload.auditLogs
      )
        ? ((healthPayload.audit_logs ??
            healthPayload.auditLogs) as AdminDashboardData['auditLogs'])
        : [],
      loginActivity,
      failedAttempts,
      securitySettings:
        (healthPayload.security_settings as SecuritySettingsState) ??
        DEFAULT_SECURITY_SETTINGS,
      lastSyncedAt: new Date().toISOString(),
    };
  },

  async createUser(payload: {
    fullName: string;
    email: string;
    role: UserRole;
    institution: string;
  }): Promise<{ message: string; user?: AdminUserRecord }> {
    const raw = await authorizedApiFetch<Record<string, unknown>>(
      '/api/admin/users',
      {
        method: 'POST',
        body: JSON.stringify({
          full_name: payload.fullName.trim(),
          email: payload.email.trim().toLowerCase(),
          role: payload.role,
          institution: payload.institution.trim(),
        }),
      }
    );
    return {
      message:
        typeof raw.message === 'string'
          ? raw.message
          : 'User account created.',
      user: raw.user
        ? mapAdminUser(raw.user as Record<string, unknown>)
        : undefined,
    };
  },

  async updateUser(
    userId: string,
    payload: {
      fullName: string;
      role: UserRole;
      institution: string;
      status: AccountStatus;
    }
  ): Promise<{ message: string }> {
    const safeId = encodeURIComponent(userId);
    const raw = await authorizedApiFetch<Record<string, unknown>>(
      `/api/admin/users/${safeId}`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          full_name: payload.fullName.trim(),
          role: payload.role,
          institution: payload.institution.trim(),
          status: payload.status,
        }),
      }
    );
    return {
      message:
        typeof raw.message === 'string' ? raw.message : 'User record updated.',
    };
  },

  async resetUserAccess(userId: string): Promise<{ message: string }> {
    const safeId = encodeURIComponent(userId);
    const raw = await authorizedApiFetch<Record<string, unknown>>(
      `/api/admin/users/${safeId}/reset-access`,
      { method: 'POST' }
    );
    return {
      message:
        typeof raw.message === 'string'
          ? raw.message
          : 'Access reset and active sessions revoked.',
    };
  },

  async updateSecuritySettings(
    settings: SecuritySettingsState
  ): Promise<{ message: string }> {
    const raw = await authorizedApiFetch<Record<string, unknown>>(
      '/api/admin/security-settings',
      {
        method: 'PUT',
        body: JSON.stringify({
          session_timeout_minutes: settings.sessionTimeoutMinutes,
          max_failed_login_attempts: settings.maxFailedLoginAttempts,
          require_email_verification: settings.requireEmailVerification,
          enforce_strict_phi_isolation: settings.enforceStrictPhiIsolation,
        }),
      }
    );
    return {
      message:
        typeof raw.message === 'string'
          ? raw.message
          : 'Security settings updated.',
    };
  },
};
