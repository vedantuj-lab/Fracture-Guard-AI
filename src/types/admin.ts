import { UserRole } from './auth';

export type AccountStatus = 'ACTIVE' | 'DISABLED' | 'PENDING_VERIFICATION';

export interface AdminUserRecord {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  institution?: string;
  status: AccountStatus;
  emailVerified: boolean;
  lastActiveAt?: string | null;
  lastLoginAt?: string | null;
  createdAt?: string;
}

export interface AdminModelRecord {
  id: string;
  modelName: string;
  version: string;
  modelType: string;
  datasetSource: string;
  supportedAnatomy: string;
  deploymentStatus: string;
  evaluationStatus: string;
}

export interface AdminAnalysisMetadataRecord {
  id: string;
  submittedByRole: string;
  anatomicalCategory: string;
  processingStatus: string;
  createdAt: string;
}

export type HealthState = 'HEALTHY' | 'DEGRADED' | 'DOWN' | 'UNKNOWN';

export interface ServiceHealthItem {
  service?:
    | 'API Health'
    | 'Backend Health'
    | 'Database Health'
    | 'Inference Service Health'
    | string;
  name?: string;
  state: HealthState;
  detail?: string;
  latencyMs?: number;
  checkedAt?: string | null;
}

export interface StorageUsageSummary {
  usedBytes: number | null;
  totalBytes: number | null;
  radiographBucketStatus: string;
  modelArtifactsStatus: string;
}

export interface AuditLogEntry {
  id: string;
  user: string;
  action: string;
  timestamp: string;
  event: string;
  status: 'SUCCESS' | 'DENIED' | 'FAILED' | 'WARNING';
}

export interface LoginActivityEntry {
  id: string;
  email: string;
  role: string;
  timestamp: string;
  outcome: 'SUCCESS' | 'FAILED' | 'LOCKED';
  sourceInfo?: string;
}

export interface SecuritySettingsState {
  sessionTimeoutMinutes: number;
  maxFailedLoginAttempts: number;
  requireEmailVerification: boolean;
  enforceStrictPhiIsolation: boolean;
}

export interface AdminOverviewSummary {
  registeredUsers?: number | null;
  totalUsers?: number | null;
  activeUsers?: number | null;
  totalAnalyses?: number | null;
  failedProcessingRequests?: number | null;
  activeModelVersions?: number | null;
  registeredModels?: number | null;
  totalStorageBytes?: number | null;
  failedLoginsCount?: number;
}

export interface AdminDashboardData {
  summary: AdminOverviewSummary;
  users: AdminUserRecord[];
  models: AdminModelRecord[];
  analysisMetadata: AdminAnalysisMetadataRecord[];
  healthServices: ServiceHealthItem[];
  storage: StorageUsageSummary;
  auditLogs: AuditLogEntry[];
  loginActivity: LoginActivityEntry[];
  failedAttempts: LoginActivityEntry[];
  securitySettings: SecuritySettingsState;
  lastSyncedAt: string | null;
}
