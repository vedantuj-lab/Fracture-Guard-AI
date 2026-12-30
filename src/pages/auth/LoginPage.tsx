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
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  AuthServiceError,
  isRegistrationEnabled,
} from '../../services/authService';
import { ROLE_DASHBOARD_ROUTES } from '../../types/auth';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEMO_CREDENTIALS = {
  doctor: {
    label: 'Medical Professional',
    email: 'doctor.demo@fractureguard.ai',
    password: 'FGDoctor@2026',
    icon: Stethoscope,
    badgeColor: 'text-[#E9A15B] border-[#E9A15B]/40 bg-[#E9A15B]/10',
  },
  researcher: {
    label: 'Researcher',
    email: 'researcher.demo@fractureguard.ai',
    password: 'FGResearch@2026',
    icon: Microscope,
    badgeColor: 'text-[#8B72FF] border-[#8B72FF]/40 bg-[#8B72FF]/10',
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
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const fillDemoCredentials = (type: 'doctor' | 'researcher') => {
    const creds = DEMO_CREDENTIALS[type];
    setEmail(creds.email);
    setPassword(creds.password);
    setFieldErrors({});
    setFormError('');
  };

  return (
    <section className="min-h-[calc(100vh-5rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#150a05] text-[#fbeee3]">
      <div className="w-full max-w-md space-y-6">
        <div className="space-y-2 text-center">
          <p className="text-xs font-mono tracking-wider text-[#f1b98a] uppercase">
            Unified Authentication Portal
          </p>
          <h1 className="text-3xl font-bold text-[#fbeee3]">
            Sign In to FractureGuard AI
          </h1>
          <p className="text-sm text-[#fbeee3]/70">
            Access your role-scoped workspace for clinical review or reliability research.
          </p>
        </div>

        {/* COMPACT DEMO ACCESS PANEL */}
        <div className="bg-[#221008] border border-[#f1b98a]/30 rounded-2xl p-4 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#f1b98a] uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Demo Access</span>
            </div>
            <span className="text-[10px] font-mono text-[#fbeee3]/60">
              Database Authenticated
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => fillDemoCredentials('doctor')}
              className="p-2.5 rounded-xl bg-[#150a05] hover:bg-[#2e170c] border border-[#f1b98a]/20 hover:border-[#f1b98a]/60 text-left transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#f1b98a]">
                <Stethoscope className="w-3.5 h-3.5" />
                <span>Doctor Demo</span>
              </div>
              <p className="text-[10px] font-mono text-[#fbeee3]/70 truncate mt-0.5">
                doctor.demo
              </p>
            </button>

            <button
              type="button"
              onClick={() => fillDemoCredentials('researcher')}
              className="p-2.5 rounded-xl bg-[#150a05] hover:bg-[#2e170c] border border-[#8B72FF]/30 hover:border-[#8B72FF]/70 text-left transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#8B72FF]">
                <Microscope className="w-3.5 h-3.5" />
                <span>Researcher Demo</span>
              </div>
              <p className="text-[10px] font-mono text-[#fbeee3]/70 truncate mt-0.5">
                researcher.demo
              </p>
            </button>
          </div>
        </div>

        {sessionExpired && (
          <div
            role="alert"
            className="bg-[#221008] border border-[#FF9B54]/50 rounded-xl p-4 flex items-start gap-3 text-xs text-[#fbeee3]"
          >
            <Clock className="w-4 h-4 text-[#FF9B54] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Session Expired</p>
              <p className="text-[#fbeee3]/70 mt-0.5">
                Your authentication session ended for security. Please sign in again to continue.
              </p>
            </div>
          </div>
        )}

        {resetSuccess && (
          <div
            role="status"
            className="bg-[#221008] border border-[#38D996]/50 rounded-xl p-4 flex items-start gap-3 text-xs text-[#fbeee3]"
          >
            <ShieldCheck className="w-4 h-4 text-[#38D996] shrink-0 mt-0.5" />
            <p>
              Password reset completed. Sign in with your updated credentials.
            </p>
          </div>
        )}

        {verifiedSuccess && (
          <div
            role="status"
            className="bg-[#221008] border border-[#38D996]/50 rounded-xl p-4 flex items-start gap-3 text-xs text-[#fbeee3]"
          >
            <ShieldCheck className="w-4 h-4 text-[#38D996] shrink-0 mt-0.5" />
            <p>Email verified successfully. You may now sign in.</p>
          </div>
        )}

        {redirectBackFrom && !sessionExpired && (
          <div
            role="status"
            className="bg-[#221008] border border-[#00D5FF]/35 rounded-xl p-3.5 text-xs text-[#fbeee3]/70"
          >
            Sign in required to access{' '}
            <span className="font-mono text-[#fbeee3]">{redirectBackFrom}</span>.
          </div>
        )}

        {/* FOCUSED LOGIN CARD */}
        <div className="bg-[#221008] border border-[#fbeee3]/15 rounded-3xl p-7 sm:p-9 shadow-2xl space-y-6 backdrop-blur-xl">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-[#fbeee3] mb-1.5"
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
                className="w-full px-4 py-3 rounded-xl bg-[#150a05] border border-[#fbeee3]/15 text-sm text-[#fbeee3] placeholder:text-[#fbeee3]/40 focus:border-[#00D5FF] focus:outline-none transition-colors"
              />
              {fieldErrors.email && (
                <p className="mt-1.5 text-xs text-[#FF647C]" role="alert">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-[#fbeee3]"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-[#f1b98a] hover:text-[#fbeee3] transition-colors"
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
                  placeholder="Enter your password"
                  className="w-full pl-4 pr-11 py-3 rounded-xl bg-[#150a05] border border-[#fbeee3]/15 text-sm text-[#fbeee3] placeholder:text-[#fbeee3]/40 focus:border-[#00D5FF] focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-[#fbeee3]/60 hover:text-[#fbeee3] transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1.5 text-xs text-[#FF647C]" role="alert">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-[#fbeee3]/70 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-[#fbeee3]/25 bg-[#150a05] accent-[#f1b98a] cursor-pointer"
                />
                <span>Remember me</span>
              </label>

              <Link
                to="/verify-email"
                className="text-xs text-[#fbeee3]/60 hover:text-[#fbeee3] transition-colors"
              >
                Verify email
              </Link>
            </div>

            {formError && (
              <div
                role="alert"
                className="bg-[#FF647C]/10 border border-[#FF647C]/40 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[#fbeee3]"
              >
                <AlertCircle className="w-4 h-4 text-[#FF647C] shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#F4C56A] to-[#FFF0D9] text-[#1d110a] text-sm font-bold shadow-lg hover:brightness-105 disabled:opacity-60 disabled:cursor-not-allowed transition-all inline-flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          {isRegistrationEnabled && (
            <div className="mt-6 pt-5 border-t border-[#fbeee3]/10 flex items-center justify-between gap-4 text-xs text-[#fbeee3]/70">
              <span>Need a clinical or research account?</span>
              <Link
                to="/register"
                className="inline-flex items-center gap-1 text-[#f1b98a] hover:text-[#fbeee3] font-semibold whitespace-nowrap"
              >
                <span>Create Account</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
