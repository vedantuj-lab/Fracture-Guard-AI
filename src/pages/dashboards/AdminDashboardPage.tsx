import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  Ban,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  FileSearch,
  HardDrive,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Menu,
  Pencil,
  RefreshCw,
  ScrollText,
  Search,
  ServerOff,
  Settings,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  authService,
  AuthServiceError,
  isBackendConfigured,
  isRegistrationEnabled,
} from '../../services/authService';
import {
  adminService,
  DEFAULT_SECURITY_SETTINGS,
  EMPTY_ADMIN_SUMMARY,
  UNKNOWN_HEALTH_SERVICES,
} from '../../services/adminService';
import { AdminUserModal } from '../../components/admin/AdminUserModal';
import { DEMO_ADMIN_DATA } from '../../data/platformData';
import {
  AccountStatus,
  AdminDashboardData,
  AdminUserRecord,
  HealthState,
  SecuritySettingsState,
} from '../../types/admin';
import { ROLE_DASHBOARD_ROUTES, ROLE_LABELS, UserRole } from '../../types/auth';

type AdminSection =
  | 'overview'
  | 'users'
  | 'roles'
  | 'models'
  | 'analysis-records'
  | 'monitoring'
  | 'audit-logs'
  | 'storage'
  | 'security'
  | 'settings';

const SIDEBAR_ITEMS: Array<{
  id: AdminSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'users', label: 'User Management', icon: Users },
  { id: 'roles', label: 'Roles and Permissions', icon: KeyRound },
  { id: 'monitoring', label: 'System & Database Status', icon: Activity },
  { id: 'audit-logs', label: 'Audit Logs', icon: ScrollText },
];

const ROLE_PERMISSION_MATRIX: Array<{
  role: UserRole;
  landingRoute: string;
  workspaceScope: string;
  clinicalRecordAccess: string;
  provisioningRule: string;
}> = [
  {
    role: 'MEDICAL_PROFESSIONAL',
    landingRoute: ROLE_DASHBOARD_ROUTES.MEDICAL_PROFESSIONAL,
    workspaceScope:
      'Radiograph upload, analysis workspace, Grad-CAM/detection/segmentation review, calibrated clinical reports',
    clinicalRecordAccess:
      'Scoped to authorised clinical submissions for patient care',
    provisioningRule:
      'Self-registration (if enabled) with email verification or admin provisioning',
  },
  {
    role: 'RESEARCHER',
    landingRoute: ROLE_DASHBOARD_ROUTES.RESEARCHER,
    workspaceScope:
      'Dataset management, model laboratory, ROC/PR/calibration/OOD/cross-dataset evaluation',
    clinicalRecordAccess:
      'De-identified research benchmarks and experiment outputs only',
    provisioningRule:
      'Self-registration (if enabled) with email verification or admin provisioning',
  },
  {
    role: 'ADMIN',
    landingRoute: ROLE_DASHBOARD_ROUTES.ADMIN,
    workspaceScope:
      'User provisioning, RBAC governance, model deployment registry, infrastructure health & audit trails',
    clinicalRecordAccess:
      'RESTRICTED — No access to raw patient radiographs, PHI, or diagnostic findings',
    provisioningRule:
      'Restricted — provisioned exclusively via backend administration',
  },
];

function formatBytes(bytes: number | null | undefined): string {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes < 0) {
    return '—';
  }
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const idx = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / Math.pow(1024, idx);
  return `${value.toFixed(idx === 0 ? 0 : 2)} ${units[idx]}`;
}

function formatTimestamp(ts?: string | null): string {
  if (!ts) return '—';
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return ts;
  return date.toLocaleString();
}

function getHealthBadgeClasses(state: HealthState): string {
  switch (state) {
    case 'HEALTHY':
      return 'bg-[#19B9A5]/15 text-[#19B9A5] border-[#19B9A5]/35';
    case 'DEGRADED':
      return 'bg-[#F3B64C]/15 text-[#F3B64C] border-[#F3B64C]/35';
    case 'DOWN':
      return 'bg-[#FF5C67]/15 text-[#FF5C67] border-[#FF5C67]/35';
    default:
      return 'bg-[#9BAAB7]/10 text-[#9BAAB7] border-[#9BAAB7]/25';
  }
}

function getStatusBadgeClasses(status: AccountStatus): string {
  switch (status) {
    case 'ACTIVE':
      return 'bg-[#19B9A5]/15 text-[#19B9A5] border-[#19B9A5]/35';
    case 'DISABLED':
      return 'bg-[#FF5C67]/15 text-[#FF5C67] border-[#FF5C67]/35';
    case 'PENDING_VERIFICATION':
      return 'bg-[#F3B64C]/15 text-[#F3B64C] border-[#F3B64C]/35';
  }
}

function AdminEmptyPanel({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="p-8 text-center space-y-2">
      <p className="text-sm font-medium text-[#F4F7FA]">{title}</p>
      <p className="text-xs text-[#9BAAB7] max-w-lg mx-auto leading-relaxed">
        {description}
      </p>
    </div>
  );
}

export function AdminDashboardPage() {
  const { user, logout, triggerExpiredSessionPreview } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('section') as AdminSection | null;
  const isValidTab = SIDEBAR_ITEMS.some((item) => item.id === initialTab);
  const [activeSection, setActiveSection] = useState<AdminSection>(
    isValidTab && initialTab ? initialTab : 'overview'
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [data, setData] = useState<AdminDashboardData>({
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
  });

  const [isLoading, setIsLoading] = useState<boolean>(isBackendConfigured);
  const [fetchError, setFetchError] = useState('');
  const [actionBanner, setActionBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // User Management filters & modal state
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const [userStatusFilter, setUserStatusFilter] = useState<
    'ALL' | AccountStatus
  >('ALL');
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUserRecord | null>(null);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  // Audit log filter
  const [auditFilter, setAuditFilter] = useState('');
  const [auditStatusFilter, setAuditStatusFilter] = useState<
    'ALL' | 'SUCCESS' | 'DENIED' | 'FAILED' | 'WARNING'
  >('ALL');

  // Security settings form state
  const [securityForm, setSecurityForm] = useState<SecuritySettingsState>(
    DEFAULT_SECURITY_SETTINGS
  );
  const [isSavingSecurity, setIsSavingSecurity] = useState(false);

  const apiUrl = authService.getApiBaseUrl();

  const handleSelectSection = (section: AdminSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    setSearchParams(section === 'overview' ? {} : { section }, {
      replace: true,
    });
  };

  const handleSessionExpired = useCallback(() => {
    void logout('expired');
    navigate('/login?reason=session_expired', { replace: true });
  }, [logout, navigate]);

  const loadAdminData = useCallback(async () => {
    setFetchError('');
    if (!isBackendConfigured || user?.isPreviewSession) {
      const demoUsersList: AdminUserRecord[] = [
        {
          id: 'demo-u1',
          fullName: 'Demo Medical Professional',
          email: 'doctor.demo@fractureguard.ai',
          role: 'MEDICAL_PROFESSIONAL',
          status: 'ACTIVE',
          institution: 'Orthopedic Radiology Center',
          emailVerified: true,
          lastLoginAt: new Date(Date.now() - 3600 * 1000).toISOString(),
          createdAt: '2026-01-10T08:00:00Z',
        },
        {
          id: 'demo-u2',
          fullName: 'Demo Researcher',
          email: 'researcher.demo@fractureguard.ai',
          role: 'RESEARCHER',
          status: 'ACTIVE',
          institution: 'Medical AI Calibration Laboratory',
          emailVerified: true,
          lastLoginAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
          createdAt: '2026-01-10T08:00:00Z',
        },
        {
          id: 'demo-u3',
          fullName: 'Demo Administrator',
          email: 'admin.demo@fractureguard.ai',
          role: 'ADMIN',
          status: 'ACTIVE',
          institution: 'System Governance & Security Console',
          emailVerified: true,
          lastLoginAt: new Date().toISOString(),
          createdAt: '2026-01-10T08:00:00Z',
        },
      ];

      setData({
        summary: {
          totalUsers: 12,
          activeUsers: 9,
          totalAnalyses: 24,
          registeredModels: 5,
          totalStorageBytes: 1542000000,
          failedLoginsCount: 2,
        },
        users: demoUsersList,
        models: [],
        analysisMetadata: [],
        healthServices: [
          { name: 'FastAPI Gateway', state: 'HEALTHY', latencyMs: 12 },
          { name: 'PyTorch Model Worker', state: 'HEALTHY', latencyMs: 45 },
          { name: 'PostgreSQL Database', state: 'HEALTHY', latencyMs: 8 },
          { name: 'S3 Image Storage', state: 'HEALTHY', latencyMs: 24 },
        ],
        storage: {
          usedBytes: 1542000000,
          totalBytes: 5000000000,
          radiographBucketStatus: 'Optimal (DEMO)',
          modelArtifactsStatus: 'Optimal (DEMO)',
        },
        auditLogs: DEMO_ADMIN_DATA.auditLogs.map((log, idx) => ({
          id: `audit-${idx}`,
          timestamp: log.timestamp,
          user: log.actor || 'Demo User',
          action: log.action || 'USER_ACTION',
          event: log.details || 'System event recorded',
          status: 'SUCCESS',
        })),
        loginActivity: [],
        failedAttempts: [],
        securitySettings: DEFAULT_SECURITY_SETTINGS,
        lastSyncedAt: new Date().toISOString(),
      });
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const result = await adminService.getDashboardData();
      setData(result);
      setSecurityForm(result.securitySettings);
    } catch (err) {
      if (err instanceof AuthServiceError && err.code === 'SESSION_EXPIRED') {
        handleSessionExpired();
        return;
      }
      setFetchError(
        err instanceof AuthServiceError
          ? err.message
          : 'Unable to load administrator governance data.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [handleSessionExpired]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const filteredUsers = useMemo(() => {
    const query = userSearch.trim().toLowerCase();
    return data.users.filter((u) => {
      if (userRoleFilter !== 'ALL' && u.role !== userRoleFilter) return false;
      if (userStatusFilter !== 'ALL' && u.status !== userStatusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        u.fullName.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query) ||
        (u.institution ?? '').toLowerCase().includes(query)
      );
    });
  }, [data.users, userRoleFilter, userSearch, userStatusFilter]);

  const filteredAuditLogs = useMemo(() => {
    const query = auditFilter.trim().toLowerCase();
    return data.auditLogs.filter((entry) => {
      if (auditStatusFilter !== 'ALL' && entry.status !== auditStatusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        entry.user.toLowerCase().includes(query) ||
        entry.action.toLowerCase().includes(query) ||
        entry.event.toLowerCase().includes(query)
      );
    });
  }, [auditFilter, auditStatusFilter, data.auditLogs]);

  const handleOpenCreateUser = () => {
    setEditingUser(null);
    setIsUserModalOpen(true);
  };

  const handleOpenEditUser = (record: AdminUserRecord) => {
    setEditingUser(record);
    setIsUserModalOpen(true);
  };

  const handleSaveUserModal = async (values: {
    fullName: string;
    email: string;
    role: UserRole;
    institution: string;
    status: AccountStatus;
  }) => {
    setActionBanner(null);
    try {
      if (editingUser) {
        const res = await adminService.updateUser(editingUser.id, {
          fullName: values.fullName,
          role: values.role,
          institution: values.institution,
          status: values.status,
        });
        setActionBanner({ type: 'success', message: res.message });
      } else {
        const res = await adminService.createUser({
          fullName: values.fullName,
          email: values.email,
          role: values.role,
          institution: values.institution,
        });
        setActionBanner({ type: 'success', message: res.message });
      }
      setIsUserModalOpen(false);
      await loadAdminData();
    } catch (err) {
      if (err instanceof AuthServiceError && err.code === 'SESSION_EXPIRED') {
        handleSessionExpired();
        return;
      }
      throw err;
    }
  };

  const handleToggleUserStatus = async (record: AdminUserRecord) => {
    setActionBanner(null);
    setBusyUserId(record.id);
    const nextStatus: AccountStatus =
      record.status === 'DISABLED' ? 'ACTIVE' : 'DISABLED';

    try {
      const res = await adminService.updateUser(record.id, {
        fullName: record.fullName,
        role: record.role,
        institution: record.institution ?? '',
        status: nextStatus,
      });
      setActionBanner({
        type: 'success',
        message: `${res.message} (${record.email} → ${nextStatus})`,
      });
      await loadAdminData();
    } catch (err) {
      if (err instanceof AuthServiceError && err.code === 'SESSION_EXPIRED') {
        handleSessionExpired();
        return;
      }
      setActionBanner({
        type: 'error',
        message:
          err instanceof AuthServiceError
            ? err.message
            : 'Unable to update account status.',
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleResetUserAccess = async (record: AdminUserRecord) => {
    setActionBanner(null);
    setBusyUserId(record.id);
    try {
      const res = await adminService.resetUserAccess(record.id);
      setActionBanner({
        type: 'success',
        message: `${res.message} (${record.email})`,
      });
      await loadAdminData();
    } catch (err) {
      if (err instanceof AuthServiceError && err.code === 'SESSION_EXPIRED') {
        handleSessionExpired();
        return;
      }
      setActionBanner({
        type: 'error',
        message:
          err instanceof AuthServiceError
            ? err.message
            : 'Unable to reset user access.',
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleSaveSecuritySettings = async (e: FormEvent) => {
    e.preventDefault();
    setActionBanner(null);
    setIsSavingSecurity(true);
    try {
      const res = await adminService.updateSecuritySettings(securityForm);
      setActionBanner({ type: 'success', message: res.message });
      await loadAdminData();
    } catch (err) {
      if (err instanceof AuthServiceError && err.code === 'SESSION_EXPIRED') {
        handleSessionExpired();
        return;
      }
      setActionBanner({
        type: 'error',
        message:
          err instanceof AuthServiceError
            ? err.message
            : 'Unable to save security policy.',
      });
    } finally {
      setIsSavingSecurity(false);
    }
  };

  const handleSignOut = async () => {
    await logout('manual');
    navigate('/login', { replace: true });
  };

  const handleTestExpiry = () => {
    triggerExpiredSessionPreview();
    navigate('/login?reason=session_expired', { replace: true });
  };

  if (!user) return null;

  const overviewCards = [
    {
      label: 'Registered Users',
      value:
        data.summary.registeredUsers !== null
          ? String(data.summary.registeredUsers)
          : '—',
      sub: 'Provisioned accounts',
    },
    {
      label: 'Active Users',
      value:
        data.summary.activeUsers !== null
          ? String(data.summary.activeUsers)
          : '—',
      sub: 'Verified active sessions',
    },
    {
      label: 'Total Analyses',
      value:
        data.summary.totalAnalyses !== null
          ? String(data.summary.totalAnalyses)
          : '—',
      sub: 'Operational job count',
    },
    {
      label: 'Failed Processing Requests',
      value:
        data.summary.failedProcessingRequests !== null
          ? String(data.summary.failedProcessingRequests)
          : '—',
      sub: 'Pipeline error telemetry',
    },
    {
      label: 'Active Model Versions',
      value:
        data.summary.activeModelVersions !== null
          ? String(data.summary.activeModelVersions)
          : '—',
      sub: 'Deployed inference weights',
    },
  ];

  const storagePercent =
    typeof data.storage.usedBytes === 'number' &&
    typeof data.storage.totalBytes === 'number' &&
    data.storage.totalBytes > 0
      ? Math.min(
          100,
          Math.round((data.storage.usedBytes / data.storage.totalBytes) * 100)
        )
      : null;

  return (
    <div className="admin-theme min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row text-[#F3F6F5]">
      {/* Mobile Section Selector */}
      <div className="lg:hidden bg-[#18222A] border-b border-[#43A78A]/30 px-4 py-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#202C35] border border-[#43A78A]/30 text-xs font-medium text-[#F3F6F5] cursor-pointer"
        >
          {mobileMenuOpen ? (
            <X className="w-4 h-4 text-[#43A78A]" />
          ) : (
            <Menu className="w-4 h-4 text-[#43A78A]" />
          )}
          <span>
            {SIDEBAR_ITEMS.find((i) => i.id === activeSection)?.label}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectSection('users')}
          className="px-3 py-1.5 rounded-lg bg-[#43A78A] text-[#18222A] text-xs font-bold cursor-pointer"
        >
          Users
        </button>
      </div>

      {/* Left Governance Sidebar */}
      <aside
        aria-label="Administrator Navigation"
        className={`${
          mobileMenuOpen ? 'block' : 'hidden'
        } lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-[#18222A] border-b lg:border-b-0 lg:border-r border-[#43A78A]/30 justify-between`}
      >
        <div className="p-4 space-y-5">
          <div className="px-2.5 pt-1 space-y-1">
            <p className="text-[11px] font-mono text-[#D4AB68] uppercase tracking-wider font-bold">
              Governance &amp; Security
            </p>
            <p className="text-xs font-semibold text-[#F3F6F5] truncate">
              {user.fullName}
            </p>
            <p className="text-[11px] text-[#B9C5CC] truncate">
              {user.institution ?? ROLE_LABELS[user.role]}
            </p>
          </div>

          <nav className="space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSection(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors text-left cursor-pointer ${
                    isActive
                      ? 'bg-[#202C35] text-[#43A78A] border border-[#43A78A]/50 font-bold shadow'
                      : 'text-[#B9C5CC] hover:text-[#F3F6F5] hover:bg-[#202C35]/50 border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#F4F7FA]/10 space-y-2.5">
          {user.isPreviewSession && (
            <button
              type="button"
              onClick={handleTestExpiry}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-[#102334] border border-[#F3B64C]/30 text-xs font-medium text-[#F3B64C] hover:bg-[#142B40] transition-colors cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>Test Expired Session</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-[#F4F7FA]/12 text-xs font-medium text-[#9BAAB7] hover:text-[#F4F7FA] hover:bg-[#102334] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-[#FF5C67] shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Governance Workspace */}
      <div className="flex-1 min-w-0">
        <header className="bg-[#091928]/60 border-b border-[#F4F7FA]/10 px-4 sm:px-8 py-6">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono text-[#F3B64C]">
                <ShieldCheck className="w-4 h-4" />
                <span>{ROLE_LABELS[user.role]}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#9BAAB7]">
                  {isBackendConfigured
                    ? 'FastAPI Governance Connected'
                    : 'Local Preview (FastAPI Unconnected)'}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-[#F4F7FA] tracking-tight">
                Administrator Governance Console
              </h1>
              <p className="text-sm text-[#9BAAB7]">
                Role governance, system reliability, audit trails, and clinical privacy boundary controls.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => void loadAdminData()}
                disabled={isLoading || !isBackendConfigured}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#102334] border border-[#F4F7FA]/15 hover:border-[#00C8E8]/50 disabled:opacity-50 text-xs font-medium text-[#F4F7FA] cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-[#00C8E8] ${
                    isLoading ? 'animate-spin' : ''
                  }`}
                />
                <span>Refresh Telemetry</span>
              </button>
            </div>
          </div>
        </header>

        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-6">
          {!isBackendConfigured && (
            <div className="bg-[#102334] border border-[#F3B64C]/35 rounded-xl p-4 flex items-start gap-3">
              <ServerOff className="w-5 h-5 text-[#F3B64C] shrink-0 mt-0.5" />
              <div className="text-xs text-[#9BAAB7] leading-relaxed">
                <p className="text-sm font-semibold text-[#F4F7FA] mb-1">
                  FastAPI Administration Backend Not Connected
                </p>
                <p>
                  <code className="font-mono text-[#00C8E8]">VITE_API_BASE_URL</code> is not configured.
                  System health telemetry, live user accounts, audit logs, and model deployment metrics remain unloaded — no simulated monitoring or synthetic operational records are generated.
                </p>
              </div>
            </div>
          )}

          {isLoading && (
            <div
              role="status"
              className="bg-[#102334] border border-[#00C8E8]/30 rounded-xl p-4 flex items-center gap-3 text-xs text-[#F4F7FA]"
            >
              <Loader2 className="w-4 h-4 text-[#00C8E8] animate-spin shrink-0" />
              <span>Synchronising governance telemetry from FastAPI...</span>
            </div>
          )}

          {fetchError && (
            <div
              role="alert"
              className="bg-[#FF5C67]/10 border border-[#FF5C67]/40 rounded-xl p-4 flex items-start gap-3 text-xs text-[#F4F7FA]"
            >
              <AlertCircle className="w-4 h-4 text-[#FF5C67] shrink-0 mt-0.5" />
              <span>{fetchError}</span>
            </div>
          )}

          {actionBanner && (
            <div
              role={actionBanner.type === 'error' ? 'alert' : 'status'}
              className={`rounded-xl p-4 flex items-start justify-between gap-3 text-xs border ${
                actionBanner.type === 'success'
                  ? 'bg-[#19B9A5]/10 border-[#19B9A5]/40 text-[#F4F7FA]'
                  : 'bg-[#FF5C67]/10 border-[#FF5C67]/40 text-[#F4F7FA]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {actionBanner.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#19B9A5] shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-[#FF5C67] shrink-0 mt-0.5" />
                )}
                <span>{actionBanner.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setActionBanner(null)}
                className="text-[#9BAAB7] hover:text-[#F4F7FA] cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* 1. OVERVIEW */}
          {activeSection === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {overviewCards.map((card) => (
                  <div
                    key={card.label}
                    className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-5 space-y-2"
                  >
                    <p className="text-xs font-medium text-[#9BAAB7]">
                      {card.label}
                    </p>
                    <p className="text-2xl font-bold font-mono text-[#F4F7FA]">
                      {card.value}
                    </p>
                    <p className="text-[11px] text-[#9BAAB7]">{card.sub}</p>
                  </div>
                ))}
              </div>

              {/* Clinical Privacy Isolation Notice */}
              <div className="bg-[#102334] border border-[#19B9A5]/35 rounded-xl p-5 flex items-start gap-3.5">
                <Lock className="w-5 h-5 text-[#19B9A5] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h2 className="text-sm font-semibold text-[#F4F7FA]">
                    Clinical Privacy Isolation &amp; Independent Server Enforcement
                  </h2>
                  <p className="text-xs text-[#9BAAB7] leading-relaxed">
                    Administrative privileges govern platform users, roles, system health, and audit logs. Administrators do <span className="text-[#F4F7FA] font-medium">not</span> receive automatic or unrestricted access to patient radiographs, clinical notes, or diagnostic predictions. FastAPI enforces all permissions independently on every endpoint.
                  </p>
                </div>
              </div>

              {/* Quick Infrastructure & Governance Snapshot */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#F4F7FA]/10 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-[#F4F7FA]">
                      Infrastructure Health Summary
                    </h2>
                    <button
                      type="button"
                      onClick={() => handleSelectSection('monitoring')}
                      className="text-xs text-[#00C8E8] hover:underline cursor-pointer"
                    >
                      Open System Monitoring
                    </button>
                  </div>
                  <div className="divide-y divide-[#F4F7FA]/8">
                    {data.healthServices.map((svc) => (
                      <div
                        key={svc.service}
                        className="px-5 py-3.5 flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#F4F7FA]">
                            {svc.service}
                          </p>
                          <p className="text-[11px] text-[#9BAAB7] truncate">
                            {svc.detail}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded border text-[11px] font-mono shrink-0 ${getHealthBadgeClasses(
                            svc.state
                          )}`}
                        >
                          {svc.state}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#F4F7FA]/10 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-[#F4F7FA]">
                      Recent Audit Events
                    </h2>
                    <button
                      type="button"
                      onClick={() => handleSelectSection('audit-logs')}
                      className="text-xs text-[#00C8E8] hover:underline cursor-pointer"
                    >
                      View All Logs
                    </button>
                  </div>
                  {data.auditLogs.length === 0 ? (
                    <AdminEmptyPanel
                      title="No Audit Events Recorded"
                      description="Connect FastAPI governance endpoints to stream verified authentication, role-change, and system administration audit trails."
                    />
                  ) : (
                    <div className="divide-y divide-[#F4F7FA]/8">
                      {data.auditLogs.slice(0, 4).map((log) => (
                        <div
                          key={log.id}
                          className="px-5 py-3.5 flex items-center justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-[#F4F7FA] truncate">
                              {log.event}
                            </p>
                            <p className="text-[11px] text-[#9BAAB7] truncate">
                              {log.user} · {log.action}
                            </p>
                          </div>
                          <span className="text-[11px] font-mono text-[#9BAAB7] shrink-0">
                            {formatTimestamp(log.timestamp)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 2. USER MANAGEMENT */}
          {activeSection === 'users' && (
            <div className="space-y-5">
              <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-1 flex-wrap items-center gap-3">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="w-4 h-4 text-[#9BAAB7] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Search name, email, or institution..."
                      aria-label="Search users"
                      className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-xs text-[#F4F7FA] focus:border-[#00C8E8] focus:outline-none"
                    />
                  </div>
                  <select
                    value={userRoleFilter}
                    onChange={(e) =>
                      setUserRoleFilter(e.target.value as 'ALL' | UserRole)
                    }
                    aria-label="Filter by role"
                    className="px-3 py-2 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-xs text-[#F4F7FA] focus:border-[#00C8E8] focus:outline-none"
                  >
                    <option value="ALL">All Roles</option>
                    <option value="MEDICAL_PROFESSIONAL">
                      Medical Professional
                    </option>
                    <option value="RESEARCHER">Researcher</option>
                    <option value="ADMIN">Administrator</option>
                  </select>
                  <select
                    value={userStatusFilter}
                    onChange={(e) =>
                      setUserStatusFilter(
                        e.target.value as 'ALL' | AccountStatus
                      )
                    }
                    aria-label="Filter by account status"
                    className="px-3 py-2 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-xs text-[#F4F7FA] focus:border-[#00C8E8] focus:outline-none"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="ACTIVE">Active</option>
                    <option value="DISABLED">Disabled</option>
                    <option value="PENDING_VERIFICATION">
                      Pending Verification
                    </option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleOpenCreateUser}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] text-[#071421] text-xs font-semibold transition-colors cursor-pointer shrink-0"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Create User</span>
                </button>
              </div>

              <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#F4F7FA]/10 flex items-center justify-between gap-4">
                  <h2 className="text-sm font-semibold text-[#F4F7FA]">
                    User Directory &amp; Role Assignments
                  </h2>
                  <span className="text-xs font-mono text-[#9BAAB7]">
                    {filteredUsers.length} account(s)
                  </span>
                </div>

                {filteredUsers.length === 0 ? (
                  <AdminEmptyPanel
                    title={
                      data.users.length === 0
                        ? 'No User Directory Loaded'
                        : 'No Users Match Current Filters'
                    }
                    description={
                      data.users.length === 0
                        ? 'User accounts will appear here once FastAPI (/api/admin/users) is connected. Use Create User to inspect account provisioning requirements.'
                        : 'Adjust search keywords or role/status filters to view matching accounts.'
                    }
                  />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#F4F7FA]/10 text-xs font-mono text-[#9BAAB7] bg-[#0B1B2B]">
                          <th className="py-3.5 px-5 font-medium">User</th>
                          <th className="py-3.5 px-5 font-medium">Role</th>
                          <th className="py-3.5 px-5 font-medium">
                            Institution
                          </th>
                          <th className="py-3.5 px-5 font-medium">
                            Account Status
                          </th>
                          <th className="py-3.5 px-5 font-medium">Verified</th>
                          <th className="py-3.5 px-5 font-medium">
                            Last Active
                          </th>
                          <th className="py-3.5 px-5 font-medium text-right">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F4F7FA]/8 text-xs">
                        {filteredUsers.map((u) => {
                          const isBusy = busyUserId === u.id;
                          return (
                            <tr key={u.id} className="hover:bg-[#142B40]/50">
                              <td className="py-3.5 px-5">
                                <p className="font-semibold text-[#F4F7FA]">
                                  {u.fullName}
                                </p>
                                <p className="text-[#9BAAB7] font-mono">
                                  {u.email}
                                </p>
                              </td>
                              <td className="py-3.5 px-5 whitespace-nowrap text-[#00C8E8] font-medium">
                                {ROLE_LABELS[u.role]}
                              </td>
                              <td className="py-3.5 px-5 text-[#9BAAB7]">
                                {u.institution || '—'}
                              </td>
                              <td className="py-3.5 px-5 whitespace-nowrap">
                                <span
                                  className={`px-2 py-0.5 rounded border text-[11px] font-mono ${getStatusBadgeClasses(
                                    u.status
                                  )}`}
                                >
                                  {u.status}
                                </span>
                              </td>
                              <td className="py-3.5 px-5 whitespace-nowrap text-[#9BAAB7]">
                                {u.emailVerified ? 'Verified' : 'Unverified'}
                              </td>
                              <td className="py-3.5 px-5 whitespace-nowrap font-mono text-[#9BAAB7]">
                                {formatTimestamp(u.lastActiveAt)}
                              </td>
                              <td className="py-3.5 px-5 whitespace-nowrap text-right">
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleOpenEditUser(u)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#F4F7FA]/15 text-[#F4F7FA] hover:border-[#00C8E8]/50 disabled:opacity-50 cursor-pointer"
                                  >
                                    <Pencil className="w-3 h-3 text-[#00C8E8]" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => void handleToggleUserStatus(u)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#F4F7FA]/15 text-[#F4F7FA] hover:border-[#FF5C67]/50 disabled:opacity-50 cursor-pointer"
                                  >
                                    <Ban className="w-3 h-3 text-[#FF5C67]" />
                                    <span>
                                      {u.status === 'DISABLED'
                                        ? 'Enable'
                                        : 'Disable'}
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => void handleResetUserAccess(u)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#F4F7FA]/15 text-[#F4F7FA] hover:border-[#F3B64C]/50 disabled:opacity-50 cursor-pointer"
                                  >
                                    <KeyRound className="w-3 h-3 text-[#F3B64C]" />
                                    <span>Reset Access</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. ROLES AND PERMISSIONS */}
          {activeSection === 'roles' && (
            <div className="space-y-6">
              <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#F4F7FA]/10 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-semibold text-[#F4F7FA]">
                      Role-Based Access &amp; Clinical Privacy Matrix
                    </h2>
                    <p className="text-xs text-[#9BAAB7] mt-0.5">
                      Frontend route guards mirror FastAPI server-side RBAC policies; backend authorization always supersedes client checks.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[#19B9A5]">
                    Least-Privilege Policy Active
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#F4F7FA]/10 text-xs font-mono text-[#9BAAB7] bg-[#0B1B2B]">
                        <th className="py-3.5 px-5 font-medium">Role</th>
                        <th className="py-3.5 px-5 font-medium">
                          Default Route
                        </th>
                        <th className="py-3.5 px-5 font-medium">
                          Permitted Workspace Scope
                        </th>
                        <th className="py-3.5 px-5 font-medium">
                          Medical Record Access
                        </th>
                        <th className="py-3.5 px-5 font-medium">
                          Provisioning Rule
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F4F7FA]/8 text-xs">
                      {ROLE_PERMISSION_MATRIX.map((row) => (
                        <tr key={row.role} className="hover:bg-[#142B40]/50">
                          <td className="py-4 px-5 font-semibold text-[#F4F7FA] whitespace-nowrap">
                            {ROLE_LABELS[row.role]}
                          </td>
                          <td className="py-4 px-5 font-mono text-[#00C8E8] whitespace-nowrap">
                            {row.landingRoute}
                          </td>
                          <td className="py-4 px-5 text-[#9BAAB7]">
                            {row.workspaceScope}
                          </td>
                          <td className="py-4 px-5 text-[#F4F7FA]/90">
                            {row.clinicalRecordAccess}
                          </td>
                          <td className="py-4 px-5 text-[#9BAAB7]">
                            {row.provisioningRule}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 4. MODEL MANAGEMENT */}
          {activeSection === 'models' && (
            <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#F4F7FA]/10 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-[#F4F7FA]">
                    Model Registry &amp; Deployment Governance
                  </h2>
                  <p className="text-xs text-[#9BAAB7] mt-0.5">
                    Registered classification, detection, and segmentation architectures served by FastAPI inference.
                  </p>
                </div>
                <span className="text-xs font-mono text-[#9BAAB7]">
                  {data.models.length} model(s)
                </span>
              </div>

              {data.models.length === 0 ? (
                <AdminEmptyPanel
                  title="No Registered Models Reported"
                  description="Connect FastAPI model registry endpoints to inspect active model versions, dataset provenance, supported anatomy, and evaluation sign-off status."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#F4F7FA]/10 text-xs font-mono text-[#9BAAB7] bg-[#0B1B2B]">
                        <th className="py-3.5 px-5 font-medium">Model Name</th>
                        <th className="py-3.5 px-5 font-medium">Version</th>
                        <th className="py-3.5 px-5 font-medium">Model Type</th>
                        <th className="py-3.5 px-5 font-medium">
                          Dataset Source
                        </th>
                        <th className="py-3.5 px-5 font-medium">
                          Supported Anatomy
                        </th>
                        <th className="py-3.5 px-5 font-medium">
                          Deployment Status
                        </th>
                        <th className="py-3.5 px-5 font-medium">
                          Evaluation Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F4F7FA]/8 text-xs">
                      {data.models.map((m) => (
                        <tr key={m.id} className="hover:bg-[#142B40]/50">
                          <td className="py-3.5 px-5 font-semibold text-[#F4F7FA] whitespace-nowrap">
                            {m.modelName}
                          </td>
                          <td className="py-3.5 px-5 font-mono text-[#00C8E8] whitespace-nowrap">
                            {m.version}
                          </td>
                          <td className="py-3.5 px-5 text-[#9BAAB7]">
                            {m.modelType}
                          </td>
                          <td className="py-3.5 px-5 text-[#9BAAB7]">
                            {m.datasetSource}
                          </td>
                          <td className="py-3.5 px-5 text-[#F4F7FA]/90">
                            {m.supportedAnatomy}
                          </td>
                          <td className="py-3.5 px-5 whitespace-nowrap font-mono text-[#19B9A5]">
                            {m.deploymentStatus}
                          </td>
                          <td className="py-3.5 px-5 whitespace-nowrap font-mono text-[#F4F7FA]">
                            {m.evaluationStatus}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 5. ANALYSIS RECORDS (PRIVACY ISOLATED METADATA ONLY) */}
          {activeSection === 'analysis-records' && (
            <div className="space-y-5">
              <div className="bg-[#102334] border border-[#F3B64C]/35 rounded-xl p-5 flex items-start gap-3.5">
                <Lock className="w-5 h-5 text-[#F3B64C] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h2 className="text-sm font-semibold text-[#F4F7FA]">
                    Restricted Clinical Boundary — Operational Metadata Only
                  </h2>
                  <p className="text-xs text-[#9BAAB7] leading-relaxed">
                    In accordance with medical privacy isolation, this administrative table displays only non-diagnostic job metadata (Analysis ID, submitting role, anatomical category, pipeline status, and timestamp). Raw radiographs, patient identifiers, probabilities, and Grad-CAM/segmentation overlays are strictly withheld from Administrator endpoints.
                  </p>
                </div>
              </div>

              <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#F4F7FA]/10 flex items-center justify-between gap-4">
                  <h2 className="text-sm font-semibold text-[#F4F7FA]">
                    Processing Queue &amp; Operational Metadata
                  </h2>
                  <span className="text-xs font-mono text-[#9BAAB7]">
                    {data.analysisMetadata.length} record(s)
                  </span>
                </div>

                {data.analysisMetadata.length === 0 ? (
                  <AdminEmptyPanel
                    title="No Analysis Metadata Records Available"
                    description="De-identified job execution metadata will appear here when FastAPI processes radiograph submissions."
                  />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#F4F7FA]/10 text-xs font-mono text-[#9BAAB7] bg-[#0B1B2B]">
                          <th className="py-3.5 px-5 font-medium">
                            Analysis ID
                          </th>
                          <th className="py-3.5 px-5 font-medium">
                            Submitted By Role
                          </th>
                          <th className="py-3.5 px-5 font-medium">
                            Anatomical Category
                          </th>
                          <th className="py-3.5 px-5 font-medium">
                            Processing Status
                          </th>
                          <th className="py-3.5 px-5 font-medium">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F4F7FA]/8 text-xs">
                        {data.analysisMetadata.map((rec) => (
                          <tr key={rec.id} className="hover:bg-[#142B40]/50">
                            <td className="py-3.5 px-5 font-mono text-[#00C8E8] whitespace-nowrap">
                              {rec.id}
                            </td>
                            <td className="py-3.5 px-5 text-[#F4F7FA]">
                              {rec.submittedByRole}
                            </td>
                            <td className="py-3.5 px-5 text-[#9BAAB7]">
                              {rec.anatomicalCategory}
                            </td>
                            <td className="py-3.5 px-5 font-mono text-[#F4F7FA]">
                              {rec.processingStatus}
                            </td>
                            <td className="py-3.5 px-5 font-mono text-[#9BAAB7] whitespace-nowrap">
                              {formatTimestamp(rec.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. SYSTEM MONITORING */}
          {activeSection === 'monitoring' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {data.healthServices.map((svc) => (
                  <div
                    key={svc.service}
                    className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs font-mono text-[#00C8E8]">
                        <Database className="w-4 h-4" />
                        <span>{svc.service}</span>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded border text-[11px] font-mono ${getHealthBadgeClasses(
                          svc.state
                        )}`}
                      >
                        {svc.state}
                      </span>
                    </div>
                    <p className="text-xs text-[#9BAAB7] leading-relaxed">
                      {svc.detail}
                    </p>
                    <p className="text-[11px] font-mono text-[#9BAAB7]/80">
                      Last Probe: {formatTimestamp(svc.checkedAt)}
                    </p>
                  </div>
                ))}

                {/* 5th Monitoring Metric: Storage Usage */}
                <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-mono text-[#19B9A5]">
                      <HardDrive className="w-4 h-4" />
                      <span>Storage Usage</span>
                    </div>
                    <span className="text-xs font-mono text-[#F4F7FA]">
                      {storagePercent !== null ? `${storagePercent}%` : '—'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold font-mono text-[#F4F7FA]">
                    {data.storage.usedBytes !== null
                      ? `${formatBytes(data.storage.usedBytes)} / ${formatBytes(
                          data.storage.totalBytes
                        )}`
                      : 'Awaiting telemetry'}
                  </p>
                  <p className="text-xs text-[#9BAAB7]">
                    Radiographs: {data.storage.radiographBucketStatus}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 7. AUDIT LOGS */}
          {activeSection === 'audit-logs' && (
            <div className="space-y-5">
              <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-5 flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-[#9BAAB7] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={auditFilter}
                    onChange={(e) => setAuditFilter(e.target.value)}
                    placeholder="Filter by user, action, or event..."
                    aria-label="Filter audit logs"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-xs text-[#F4F7FA] focus:border-[#00C8E8] focus:outline-none"
                  />
                </div>
                <select
                  value={auditStatusFilter}
                  onChange={(e) =>
                    setAuditStatusFilter(
                      e.target.value as
                        | 'ALL'
                        | 'SUCCESS'
                        | 'DENIED'
                        | 'FAILED'
                        | 'WARNING'
                    )
                  }
                  aria-label="Filter audit log status"
                  className="px-3 py-2 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-xs text-[#F4F7FA] focus:border-[#00C8E8] focus:outline-none"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="SUCCESS">Success</option>
                  <option value="DENIED">Denied</option>
                  <option value="FAILED">Failed</option>
                  <option value="WARNING">Warning</option>
                </select>
              </div>

              <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#F4F7FA]/10 flex items-center justify-between gap-4">
                  <h2 className="text-sm font-semibold text-[#F4F7FA]">
                    Immutable Security &amp; Governance Audit Trail
                  </h2>
                  <span className="text-xs font-mono text-[#9BAAB7]">
                    {filteredAuditLogs.length} event(s)
                  </span>
                </div>

                {filteredAuditLogs.length === 0 ? (
                  <AdminEmptyPanel
                    title="No Audit Logs Available"
                    description="Audit records for authentication events, RBAC rejections, user modifications, and model registry updates are streamed from FastAPI."
                  />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#F4F7FA]/10 text-xs font-mono text-[#9BAAB7] bg-[#0B1B2B]">
                          <th className="py-3.5 px-5 font-medium">User</th>
                          <th className="py-3.5 px-5 font-medium">Action</th>
                          <th className="py-3.5 px-5 font-medium">Timestamp</th>
                          <th className="py-3.5 px-5 font-medium">Event</th>
                          <th className="py-3.5 px-5 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F4F7FA]/8 text-xs">
                        {filteredAuditLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-[#142B40]/50">
                            <td className="py-3.5 px-5 font-mono text-[#F4F7FA]">
                              {log.user}
                            </td>
                            <td className="py-3.5 px-5 font-mono text-[#00C8E8]">
                              {log.action}
                            </td>
                            <td className="py-3.5 px-5 font-mono text-[#9BAAB7] whitespace-nowrap">
                              {formatTimestamp(log.timestamp)}
                            </td>
                            <td className="py-3.5 px-5 text-[#9BAAB7]">
                              {log.event}
                            </td>
                            <td className="py-3.5 px-5 whitespace-nowrap font-mono">
                              <span
                                className={
                                  log.status === 'SUCCESS'
                                    ? 'text-[#19B9A5]'
                                    : log.status === 'WARNING'
                                      ? 'text-[#F3B64C]'
                                      : 'text-[#FF5C67]'
                                }
                              >
                                {log.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 8. STORAGE */}
          {activeSection === 'storage' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-6 space-y-2">
                  <p className="text-xs font-mono text-[#00C8E8]">
                    Total Storage Capacity
                  </p>
                  <p className="text-2xl font-bold font-mono text-[#F4F7FA]">
                    {data.storage.usedBytes !== null
                      ? formatBytes(data.storage.usedBytes)
                      : '—'}
                  </p>
                  <p className="text-xs text-[#9BAAB7]">
                    Allocated quota: {formatBytes(data.storage.totalBytes)}
                  </p>
                  {storagePercent !== null && (
                    <div className="pt-2">
                      <div className="h-2 rounded-full bg-[#071421] overflow-hidden">
                        <div
                          className="h-full bg-[#00C8E8]"
                          style={{ width: `${storagePercent}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-6 space-y-2">
                  <p className="text-xs font-mono text-[#19B9A5]">
                    Clinical Radiograph Object Store
                  </p>
                  <p className="text-base font-semibold text-[#F4F7FA]">
                    {data.storage.radiographBucketStatus}
                  </p>
                  <p className="text-xs text-[#9BAAB7]">
                    Encrypted at rest; direct object reads restricted to scoped clinical inference services.
                  </p>
                </div>

                <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-6 space-y-2">
                  <p className="text-xs font-mono text-[#F3B64C]">
                    Model Weights &amp; Calibration Artifacts
                  </p>
                  <p className="text-base font-semibold text-[#F4F7FA]">
                    {data.storage.modelArtifactsStatus}
                  </p>
                  <p className="text-xs text-[#9BAAB7]">
                    Versioned checkpoints, temperature scaling parameters, and OOD thresholds.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 9. SECURITY */}
          {activeSection === 'security' && (
            <div className="space-y-6">
              {/* Access Management Summary */}
              <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-[#F4F7FA]">
                    Access Management &amp; Session Governance
                  </h2>
                  <p className="text-xs text-[#9BAAB7]">
                    Bearer tokens reside strictly in JavaScript memory; FastAPI validates signatures, role scopes, and clinical isolation on every call.
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSelectSection('users')}
                    className="px-3.5 py-2 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 hover:border-[#00C8E8]/50 text-xs font-medium text-[#F4F7FA] cursor-pointer"
                  >
                    Manage Users
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectSection('roles')}
                    className="px-3.5 py-2 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 hover:border-[#00C8E8]/50 text-xs font-medium text-[#F4F7FA] cursor-pointer"
                  >
                    Inspect RBAC Matrix
                  </button>
                </div>
              </div>

              {/* Login Activity & Failed Login Attempts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#F4F7FA]/10 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#F4F7FA]">
                      Login Activity
                    </h3>
                    <span className="text-xs font-mono text-[#9BAAB7]">
                      {data.loginActivity.length} event(s)
                    </span>
                  </div>
                  {data.loginActivity.length === 0 ? (
                    <AdminEmptyPanel
                      title="No Login Activity Streamed"
                      description="Authentication events will display once connected to FastAPI."
                    />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-[#F4F7FA]/10 font-mono text-[#9BAAB7] bg-[#0B1B2B]">
                            <th className="py-3 px-4 font-medium">Account</th>
                            <th className="py-3 px-4 font-medium">Outcome</th>
                            <th className="py-3 px-4 font-medium">Time</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F4F7FA]/8">
                          {data.loginActivity.map((item) => (
                            <tr key={item.id}>
                              <td className="py-3 px-4">
                                <p className="font-mono text-[#F4F7FA]">
                                  {item.email}
                                </p>
                                <p className="text-[11px] text-[#9BAAB7]">
                                  {item.role}
                                </p>
                              </td>
                              <td className="py-3 px-4 font-mono">
                                <span
                                  className={
                                    item.outcome === 'SUCCESS'
                                      ? 'text-[#19B9A5]'
                                      : 'text-[#FF5C67]'
                                  }
                                >
                                  {item.outcome}
                                </span>
                              </td>
                              <td className="py-3 px-4 font-mono text-[#9BAAB7] whitespace-nowrap">
                                {formatTimestamp(item.timestamp)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#F4F7FA]/10 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#F4F7FA]">
                      Failed Login Attempts
                    </h3>
                    <span className="text-xs font-mono text-[#FF5C67]">
                      {data.failedAttempts.length} alert(s)
                    </span>
                  </div>
                  {data.failedAttempts.length === 0 ? (
                    <AdminEmptyPanel
                      title="No Failed Login Attempts Recorded"
                      description="Failed authentication and account lockout alerts are reported here from FastAPI."
                    />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-[#F4F7FA]/10 font-mono text-[#9BAAB7] bg-[#0B1B2B]">
                            <th className="py-3 px-4 font-medium">Account</th>
                            <th className="py-3 px-4 font-medium">Status</th>
                            <th className="py-3 px-4 font-medium">Time</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F4F7FA]/8">
                          {data.failedAttempts.map((item) => (
                            <tr key={item.id}>
                              <td className="py-3 px-4">
                                <p className="font-mono text-[#F4F7FA]">
                                  {item.email}
                                </p>
                                <p className="text-[11px] text-[#9BAAB7]">
                                  {item.sourceInfo || item.role}
                                </p>
                              </td>
                              <td className="py-3 px-4 font-mono text-[#FF5C67]">
                                {item.outcome}
                              </td>
                              <td className="py-3 px-4 font-mono text-[#9BAAB7] whitespace-nowrap">
                                {formatTimestamp(item.timestamp)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              {/* Security Settings Form */}
              <form
                onSubmit={(e) => void handleSaveSecuritySettings(e)}
                className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-6 space-y-5"
              >
                <div className="flex items-center justify-between gap-4 border-b border-[#F4F7FA]/10 pb-4">
                  <div>
                    <h3 className="text-base font-semibold text-[#F4F7FA]">
                      Security Policy Settings
                    </h3>
                    <p className="text-xs text-[#9BAAB7] mt-0.5">
                      Persisted and enforced via FastAPI (<code className="font-mono text-[#00C8E8]">PUT /api/admin/security-settings</code>).
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="sec-session-timeout"
                      className="block text-xs font-medium text-[#F4F7FA] mb-1.5"
                    >
                      Session Timeout (minutes)
                    </label>
                    <input
                      id="sec-session-timeout"
                      type="number"
                      min={5}
                      max={1440}
                      value={securityForm.sessionTimeoutMinutes}
                      onChange={(e) =>
                        setSecurityForm((prev) => ({
                          ...prev,
                          sessionTimeoutMinutes:
                            Number(e.target.value) || prev.sessionTimeoutMinutes,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm text-[#F4F7FA] font-mono focus:border-[#00C8E8] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="sec-max-failed"
                      className="block text-xs font-medium text-[#F4F7FA] mb-1.5"
                    >
                      Max Failed Login Attempts Before Lockout
                    </label>
                    <input
                      id="sec-max-failed"
                      type="number"
                      min={3}
                      max={20}
                      value={securityForm.maxFailedLoginAttempts}
                      onChange={(e) =>
                        setSecurityForm((prev) => ({
                          ...prev,
                          maxFailedLoginAttempts:
                            Number(e.target.value) ||
                            prev.maxFailedLoginAttempts,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm text-[#F4F7FA] font-mono focus:border-[#00C8E8] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex items-start gap-3 p-4 rounded-lg bg-[#071421] border border-[#F4F7FA]/12 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={securityForm.requireEmailVerification}
                      onChange={(e) =>
                        setSecurityForm((prev) => ({
                          ...prev,
                          requireEmailVerification: e.target.checked,
                        }))
                      }
                      className="mt-0.5 accent-[#00C8E8]"
                    />
                    <span className="text-xs">
                      <span className="block font-semibold text-[#F4F7FA]">
                        Require Email Verification
                      </span>
                      <span className="text-[#9BAAB7]">
                        Block dashboard access until account email ownership is verified.
                      </span>
                    </span>
                  </label>

                  <label className="flex items-start gap-3 p-4 rounded-lg bg-[#071421] border border-[#F4F7FA]/12 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={securityForm.enforceStrictPhiIsolation}
                      onChange={(e) =>
                        setSecurityForm((prev) => ({
                          ...prev,
                          enforceStrictPhiIsolation: e.target.checked,
                        }))
                      }
                      className="mt-0.5 accent-[#19B9A5]"
                    />
                    <span className="text-xs">
                      <span className="block font-semibold text-[#F4F7FA]">
                        Enforce Strict Clinical PHI Isolation
                      </span>
                      <span className="text-[#9BAAB7]">
                        Prevent Administrator accounts from querying raw radiographs or diagnostic predictions.
                      </span>
                    </span>
                  </label>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSavingSecurity}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] disabled:opacity-60 text-[#071421] text-xs font-semibold cursor-pointer"
                  >
                    {isSavingSecurity && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    )}
                    <span>Save Security Policy</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* 10. SETTINGS */}
          {activeSection === 'settings' && (
            <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-6 space-y-6">
              <div>
                <h2 className="text-base font-semibold text-[#F4F7FA]">
                  Platform Governance Configuration
                </h2>
                <p className="text-xs text-[#9BAAB7] mt-1">
                  Runtime integration settings verified from environment configuration and FastAPI policy defaults.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-[#071421] border border-[#F4F7FA]/12 rounded-lg p-4 space-y-1.5">
                  <p className="font-mono text-[#00C8E8]">VITE_API_BASE_URL</p>
                  <p className="text-sm font-semibold text-[#F4F7FA] font-mono break-all">
                    {apiUrl || 'Not configured'}
                  </p>
                  <p className="text-[#9BAAB7]">
                    Target origin for FastAPI auth, analysis, research, and admin endpoints.
                  </p>
                </div>

                <div className="bg-[#071421] border border-[#F4F7FA]/12 rounded-lg p-4 space-y-1.5">
                  <p className="font-mono text-[#19B9A5]">
                    VITE_ENABLE_REGISTRATION
                  </p>
                  <p className="text-sm font-semibold text-[#F4F7FA]">
                    {isRegistrationEnabled
                      ? 'Enabled (Clinical & Research Roles Only)'
                      : 'Disabled'}
                  </p>
                  <p className="text-[#9BAAB7]">
                    Administrator accounts remain blocked from self-registration regardless of this flag.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#F4F7FA]/10">
                <p className="text-xs text-[#9BAAB7]">
                  Last telemetry sync: {formatTimestamp(data.lastSyncedAt)}
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectSection('security')}
                  className="px-4 py-2 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 hover:border-[#00C8E8]/50 text-xs font-medium text-[#F4F7FA] cursor-pointer"
                >
                  Configure Security Policies
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <AdminUserModal
        isOpen={isUserModalOpen}
        editingUser={editingUser}
        onClose={() => setIsUserModalOpen(false)}
        onSave={handleSaveUserModal}
      />
    </div>
  );
}
