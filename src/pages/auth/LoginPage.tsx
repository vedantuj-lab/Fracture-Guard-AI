import { FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Microscope,
  Activity,
  Crosshair,
  Gauge,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  AuthServiceError,
  isRegistrationEnabled,
} from '../../services/authService';
import { ROLE_DASHBOARD_ROUTES, UserRole } from '../../types/auth';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEMO_CREDENTIALS = {
  doctor: {
    label: 'Medical Professional',
    email: 'doctor.demo@fractureguard.ai',
    password: 'FGDoctor@2026',
    role: 'MEDICAL_PROFESSIONAL' as UserRole,
    description: 'X-ray analysis, spatial grounding & clinical reporting workstation.',
  },
  researcher: {
    label: 'Researcher',
    email: 'researcher.demo@fractureguard.ai',
    password: 'FGResearch@2026',
    role: 'RESEARCHER' as UserRole,
    description: 'Dataset intelligence, model evaluation & reliability lab.',
  },
};

export function LoginPage() {
  const { login, status } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>('MEDICAL_PROFESSIONAL');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDemoModal, setShowDemoModal] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = useState('');

  const sessionExpired =
    status === 'expired' || searchParams.get('reason') === 'session_expired';
  const resetSuccess = searchParams.get('reset') === 'success';
  const verifiedSuccess = searchParams.get('verified') === 'success';

  const redirectBackFrom = (location.state as { from?: string } | null)?.from;

  const validate = (): boolean => {
    const nextErrors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const authenticatedUser = await login({
        email,
        password,
        rememberMe,
      });
      const roleDashboard = ROLE_DASHBOARD_ROUTES[authenticatedUser.role];
      navigate(roleDashboard, { replace: true });
    } catch (err) {
      if (err instanceof AuthServiceError) {
        setFormError(err.message);
      } else {
        setFormError('Unable to authenticate. Verify credentials and backend server status.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApplyDemoCredentials = (type: 'doctor' | 'researcher') => {
    const creds = DEMO_CREDENTIALS[type];
    setEmail(creds.email);
    setPassword(creds.password);
    setSelectedRole(creds.role);
    setFieldErrors({});
    setFormError('');
    setShowDemoModal(false);
  };

  return (
    <div className="min-h-screen bg-[#100A08] text-[#F4F5F3] flex flex-col lg:flex-row font-sans overflow-hidden selection:bg-[#F5BD83]/30">
      {/* =========================================================================
          LEFT PANEL — MEDICAL INTELLIGENCE (52% Desktop Width)
         ========================================================================= */}
      <div className="lg:w-[52%] relative bg-[#100A08] border-b lg:border-b-0 lg:border-r border-[#F5BD83]/15 flex flex-col justify-between p-8 lg:p-12 overflow-hidden min-h-[500px]">
        {/* Ambient Dark Gradient Lighting */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_75%_60%_at_30%_30%,rgba(245,189,131,0.12),transparent_70%),radial-gradient(ellipse_50%_50%_at_80%_80%,rgba(25,200,229,0.1),transparent)]"
        />

        {/* Top Brand Header */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#142635] border border-[#F5BD83]/30 shadow-lg group-hover:border-[#F5BD83] transition-all">
              <Activity className="w-5 h-5 text-[#F5BD83]" />
            </div>
            <div className="flex flex-col">
              <span className="font-[family-name:var(--font-display)] text-lg font-bold text-white tracking-tight">
                FractureGuard <span className="text-[#F5BD83]">AI</span>
              </span>
              <span className="text-[10px] font-mono tracking-widest text-[#F5BD83]/80 uppercase -mt-0.5">
                Medical Intelligence
              </span>
            </div>
          </Link>
          <span className="hidden sm:inline-flex px-3 py-1 rounded-full bg-[#142635] border border-[#F5BD83]/20 font-mono text-[11px] text-[#F5BD83]">
            v2.4 Production Engine
          </span>
        </div>

        {/* Center Visual Radiograph Viewport & Scanning Animation */}
        <div className="relative z-10 my-8 space-y-6">
          <div className="relative rounded-3xl overflow-hidden border border-[#F5BD83]/25 bg-[#0B1C28] aspect-[16/9] shadow-2xl group">
            <img
              src="/src/assets/images/hero_radiograph_wrist_1798207251449.jpg"
              alt="Musculoskeletal wrist radiograph study"
              className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
            />
            {/* Active Scanning Line Animation */}
            <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#19C8E5] to-transparent shadow-[0_0_15px_#19C8E5] animate-pulse top-1/2" />

            {/* Diagnostic ROI Marker */}
            <div className="absolute top-[40%] left-[44%] w-[18%] h-[28%] border-2 border-[#19C8E5] bg-[#19C8E5]/15 rounded flex items-start p-1 shadow-[0_0_20px_rgba(25,200,229,0.4)]">
              <span className="text-[9px] font-mono font-bold bg-[#100A08] text-[#19C8E5] px-1 rounded border border-[#19C8E5]/40">
                Distal Radius ROI
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-extrabold text-white leading-tight">
              See Beyond the X-Ray.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F5BD83] via-[#19C8E5] to-[#42D7B0]">
                Understand the Uncertainty.
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-[#AAB8C0] leading-relaxed max-w-xl">
              An AI-assisted musculoskeletal radiography intelligence platform designed to support fracture analysis, explainable localisation and reliability assessment.
            </p>
          </div>

          {/* 3 Feature Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 rounded-2xl bg-[#142635]/80 border border-[#F5BD83]/20 space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#F5BD83]">
                <Activity className="w-3.5 h-3.5" />
                <span>01 · FRACTURE</span>
              </div>
              <p className="text-[11px] text-[#AAB8C0] leading-normal">
                AI-assisted radiographic screening.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#142635]/80 border border-[#19C8E5]/20 space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#19C8E5]">
                <Crosshair className="w-3.5 h-3.5" />
                <span>02 · LOCALISATION</span>
              </div>
              <p className="text-[11px] text-[#AAB8C0] leading-normal">
                Visual grounding of fracture bounds.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#142635]/80 border border-[#A99AEF]/20 space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#A99AEF]">
                <Gauge className="w-3.5 h-3.5" />
                <span>03 · RELIABILITY</span>
              </div>
              <p className="text-[11px] text-[#AAB8C0] leading-normal">
                Calibrated confidence &amp; variance.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Disclaimer */}
        <div className="relative z-10 pt-4 border-t border-[#F5BD83]/10 text-[11px] text-[#71838C]">
          Clinical decision support and research evaluation prototype. Not a standalone diagnostic system.
        </div>
      </div>

      {/* =========================================================================
          RIGHT PANEL — AUTHENTICATION (48% Desktop Width)
         ========================================================================= */}
      <div className="lg:w-[48%] relative bg-[#100A08] flex flex-col justify-between p-6 sm:p-10 lg:p-12 overflow-y-auto">
        <div className="max-w-md mx-auto w-full space-y-6 my-auto">
          {/* Header */}
          <div className="space-y-1.5 text-center sm:text-left">
            <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-white">
              Welcome Back
            </h2>
            <p className="text-xs sm:text-sm text-[#AAB8C0]">
              Sign in to access your FractureGuard workspace.
            </p>
          </div>

          {/* System Alerts */}
          {sessionExpired && (
            <div
              role="alert"
              className="bg-[#142635] border border-[#F5BD83]/50 rounded-2xl p-4 flex items-start gap-3 text-xs text-white"
            >
              <Clock className="w-4 h-4 text-[#F5BD83] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#F5BD83]">Session Expired</p>
                <p className="text-[#AAB8C0] mt-0.5">
                  Your session ended for security. Please sign in again.
                </p>
              </div>
            </div>
          )}

          {resetSuccess && (
            <div
              role="status"
              className="bg-[#142635] border border-[#42D7B0]/50 rounded-2xl p-4 flex items-start gap-3 text-xs text-white"
            >
              <ShieldCheck className="w-4 h-4 text-[#42D7B0] shrink-0 mt-0.5" />
              <p>Password reset completed. Sign in with your updated credentials.</p>
            </div>
          )}

          {verifiedSuccess && (
            <div
              role="status"
              className="bg-[#142635] border border-[#42D7B0]/50 rounded-2xl p-4 flex items-start gap-3 text-xs text-white"
            >
              <ShieldCheck className="w-4 h-4 text-[#42D7B0] shrink-0 mt-0.5" />
              <p>Email verified successfully. You may now sign in.</p>
            </div>
          )}

          {redirectBackFrom && !sessionExpired && (
            <div
              role="status"
              className="bg-[#142635] border border-[#19C8E5]/40 rounded-2xl p-3.5 text-xs text-[#AAB8C0]"
            >
              Sign in required to access{' '}
              <span className="font-mono text-white">{redirectBackFrom}</span>.
            </div>
          )}

          {/* Role Selection Switcher */}
          <div className="space-y-2">
            <span className="block text-[11px] font-mono font-bold text-[#AAB8C0] uppercase">
              Select Workspace Role
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedRole('MEDICAL_PROFESSIONAL')}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer space-y-1 ${
                  selectedRole === 'MEDICAL_PROFESSIONAL'
                    ? 'bg-[#142635] border-[#F5BD83] shadow-[0_0_20px_rgba(245,189,131,0.25)]'
                    : 'bg-[#190E0A]/60 border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold text-[#F5BD83]">
                  <Stethoscope className="w-4 h-4" />
                  <span>Medical Professional</span>
                </div>
                <p className="text-[10px] text-[#71838C]">Clinical review &amp; X-ray analysis</p>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRole('RESEARCHER')}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer space-y-1 ${
                  selectedRole === 'RESEARCHER'
                    ? 'bg-[#142635] border-[#A99AEF] shadow-[0_0_20px_rgba(169,154,239,0.25)]'
                    : 'bg-[#190E0A]/60 border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold text-[#A99AEF]">
                  <Microscope className="w-4 h-4" />
                  <span>Researcher</span>
                </div>
                <p className="text-[10px] text-[#71838C]">Dataset curation &amp; reliability lab</p>
              </button>
            </div>
          </div>

          {/* Authentication Form Card */}
          <div className="bg-[#142635] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold text-[#F4F5F3] mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.email)}
                  placeholder="clinician@hospital.org"
                  className="w-full px-4 py-3 rounded-xl bg-[#0B1C28] border border-white/10 text-xs sm:text-sm text-white placeholder:text-[#71838C] focus:border-[#F5BD83] focus:outline-none transition-colors font-sans"
                />
                {fieldErrors.email && (
                  <p className="mt-1.5 text-xs text-[#F17886]" role="alert">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-[#F4F5F3]"
                  >
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs text-[#F5BD83] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.password)}
                    placeholder="Enter password"
                    className="w-full pl-4 pr-11 py-3 rounded-xl bg-[#0B1C28] border border-white/10 text-xs sm:text-sm text-white placeholder:text-[#71838C] focus:border-[#F5BD83] focus:outline-none transition-colors font-sans"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-[#71838C] hover:text-white transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1.5 text-xs text-[#F17886]" role="alert">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-[#AAB8C0] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-white/20 bg-[#0B1C28] accent-[#F5BD83] cursor-pointer"
                  />
                  <span>Remember me</span>
                </label>

                <Link
                  to="/verify-email"
                  className="text-xs text-[#71838C] hover:text-[#F4F5F3] transition-colors"
                >
                  Verify email
                </Link>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="bg-[#F17886]/10 border border-[#F17886]/40 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-white"
                >
                  <AlertCircle className="w-4 h-4 text-[#F17886] shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-4 rounded-xl bg-[#F5BD83] hover:bg-[#F2A65A] text-[#100A08] text-xs font-bold shadow-lg disabled:opacity-60 disabled:cursor-not-allowed transition-all inline-flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Sign In to Workspace</span>
                  </>
                )}
              </button>
            </form>

            {isRegistrationEnabled && (
              <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between gap-4 text-xs text-[#AAB8C0]">
                <span>New to FractureGuard AI?</span>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1 text-[#F5BD83] hover:underline font-semibold"
                >
                  <span>Create Account</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          {/* Discreet Demo Explorer Link */}
          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => setShowDemoModal(true)}
              className="inline-flex items-center gap-1.5 text-xs font-mono text-[#F5BD83] hover:underline cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Exploring FractureGuard AI? Explore Demo Workspace</span>
            </button>
          </div>
        </div>
      </div>

      {/* Demo Credentials Explorer Modal */}
      {showDemoModal && (
        <div className="fixed inset-0 z-50 bg-[#100A08]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#142635] border border-[#F5BD83]/40 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-5 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#F5BD83] uppercase">
                <Sparkles className="w-4 h-4" />
                <span>Demo Workspace Credentials</span>
              </div>
              <button
                type="button"
                onClick={() => setShowDemoModal(false)}
                className="text-[#71838C] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#AAB8C0] leading-relaxed">
              Select a pre-provisioned demo role to populate credentials for local exploration.
            </p>

            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-[#0B1C28] border border-[#F5BD83]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#F5BD83]">
                    <Stethoscope className="w-4 h-4" />
                    <span>Medical Professional Demo</span>
                  </div>
                  <p className="text-[11px] font-mono text-[#71838C]">
                    doctor.demo@fractureguard.ai
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleApplyDemoCredentials('doctor')}
                  className="px-4 py-2 rounded-xl bg-[#F5BD83] text-[#100A08] text-xs font-bold shrink-0 cursor-pointer"
                >
                  Continue as Doctor
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B1C28] border border-[#A99AEF]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#A99AEF]">
                    <Microscope className="w-4 h-4" />
                    <span>Researcher Demo</span>
                  </div>
                  <p className="text-[11px] font-mono text-[#71838C]">
                    researcher.demo@fractureguard.ai
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleApplyDemoCredentials('researcher')}
                  className="px-4 py-2 rounded-xl bg-[#A99AEF] text-[#100A08] text-xs font-bold shrink-0 cursor-pointer"
                >
                  Continue as Researcher
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
