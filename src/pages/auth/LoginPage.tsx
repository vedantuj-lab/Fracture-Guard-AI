import { FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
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
  Database,
  Cpu,
  FileSpreadsheet,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  AuthServiceError,
  isRegistrationEnabled,
} from '../../services/authService';
import { ROLE_DASHBOARD_ROUTES, UserRole } from '../../types/auth';
import { DemoCredentialsModal } from '../../components/auth/DemoCredentialsModal';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEMO_CREDENTIALS = {
  doctor: {
    label: 'Medical Professional',
    email: 'doctor.demo@fractureguard.ai',
    password: 'FGDoctor@2026',
    role: 'MEDICAL_PROFESSIONAL' as UserRole,
    description: 'Arctic Clinical workstation for AI-assisted fracture analysis.',
  },
  researcher: {
    label: 'Researcher',
    email: 'researcher.demo@fractureguard.ai',
    password: 'FGResearch@2026',
    role: 'RESEARCHER' as UserRole,
    description: 'Quantum Violet laboratory for AI reliability & dataset research.',
  },
};

type AuthStep = 'ENTRY' | 'DOCTOR_LOGIN' | 'RESEARCHER_LOGIN';

export function LoginPage() {
  const { login, status } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  // Role Entry Step State
  const queryRole = searchParams.get('role');
  const initialStep: AuthStep =
    queryRole === 'researcher'
      ? 'RESEARCHER_LOGIN'
      : queryRole === 'doctor'
      ? 'DOCTOR_LOGIN'
      : 'ENTRY';

  const [authStep, setAuthStep] = useState<AuthStep>(initialStep);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [showDoctorDemoPass, setShowDoctorDemoPass] = useState(false);
  const [showResearchDemoPass, setShowResearchDemoPass] = useState(false);
  const [demoLoadedMsg, setDemoLoadedMsg] = useState('');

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
    setFieldErrors({});
    setFormError('');
    setShowDemoModal(false);
    setDemoLoadedMsg(`Loaded demo credentials for ${creds.label} (${creds.email}).`);
    setAuthStep(type === 'doctor' ? 'DOCTOR_LOGIN' : 'RESEARCHER_LOGIN');
  };

  // =========================================================================
  // 1. AUTHENTICATION ENTRY STEP (Two Distinct Workspaces Gateway)
  // =========================================================================
  if (authStep === 'ENTRY') {
    return (
      <div className="min-h-screen bg-[#100A08] text-[#CBD5E1] flex flex-col justify-between p-6 sm:p-12 font-sans selection:bg-[#7DD3FC]/30">
        {/* Top Header */}
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#123B35] border border-[#7DD3FC]/30 shadow-lg group-hover:border-[#7DD3FC] transition-all">
              <Activity className="w-5 h-5 text-[#7DD3FC]" />
            </div>
            <div className="flex flex-col">
              <span className="font-[family-name:var(--font-display)] text-lg font-bold text-white tracking-tight">
                FractureGuard <span className="text-[#7DD3FC]">AI</span>
              </span>
              <span className="text-[10px] font-mono tracking-widest text-[#34D399] uppercase -mt-0.5">
                Medical Intelligence Gateway
              </span>
            </div>
          </Link>
          <span className="px-3.5 py-1 rounded-full bg-[#123B35] border border-[#34D399]/30 font-mono text-xs text-[#34D399]">
            Dual Authentication Gateway
          </span>
        </div>

        {/* Center Content: Entry Title & Two Distinct Cards */}
        <div className="max-w-5xl mx-auto w-full my-auto py-12 space-y-10">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              Enter Your Intelligence Workspace
            </h1>
            <p className="text-sm sm:text-base text-[#CBD5E1]/80 leading-relaxed">
              Choose your workspace to access the specialized tools designed for your role.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
            {/* CARD 1: MEDICAL PROFESSIONAL — ARCTIC CLINICAL */}
            <div
              onClick={() => setAuthStep('DOCTOR_LOGIN')}
              className="group relative rounded-3xl overflow-hidden border border-[#7DD3FC]/30 bg-gradient-to-b from-[#101820] via-[#123B35] to-[#101820] p-8 flex flex-col justify-between space-y-8 shadow-[0_20px_50px_rgba(125,211,252,0.1)] hover:shadow-[0_20px_60px_rgba(52,211,153,0.25)] hover:border-[#34D399] transition-all duration-500 cursor-pointer transform hover:-translate-y-1"
            >
              <div className="relative z-10 space-y-4">
                <div className="relative rounded-2xl overflow-hidden border border-[#7DD3FC]/25 aspect-[16/9] shadow-xl">
                  <img
                    src="/src/assets/images/hero_radiograph_wrist_1798207251449.jpg"
                    alt="Arctic Clinical Radiography Workstation"
                    className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101820] via-transparent to-transparent opacity-80" />
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#101820]/90 border border-[#7DD3FC]/40 text-[10px] font-mono font-bold text-[#7DD3FC] uppercase tracking-wider flex items-center gap-1.5">
                    <Stethoscope className="w-3.5 h-3.5 text-[#34D399]" />
                    <span>Arctic Clinical</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white group-hover:text-[#7DD3FC] transition-colors">
                    Medical Professional
                  </h2>
                  <p className="text-xs text-[#CBD5E1] leading-relaxed">
                    AI-assisted radiographic analysis, clinical review and explainable fracture intelligence.
                  </p>
                </div>
              </div>

              <div className="relative z-10 pt-4 border-t border-[#7DD3FC]/20 flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#34D399]">Glacier Blue &amp; Emerald</span>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7DD3FC] to-[#34D399] text-[#101820] text-xs font-bold shadow group-hover:brightness-110 transition-colors"
                >
                  <span>Enter Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* CARD 2: RESEARCHER — QUANTUM VIOLET */}
            <div
              onClick={() => setAuthStep('RESEARCHER_LOGIN')}
              className="group relative rounded-3xl overflow-hidden border border-[#A99AEF]/30 bg-gradient-to-b from-[#17132F] via-[#2A1F4D] to-[#17132F] p-8 flex flex-col justify-between space-y-8 shadow-[0_20px_50px_rgba(232,121,249,0.12)] hover:shadow-[0_20px_60px_rgba(71,118,230,0.3)] hover:border-[#E879F9] transition-all duration-500 cursor-pointer transform hover:-translate-y-1"
            >
              <div className="relative z-10 space-y-4">
                <div className="relative rounded-2xl overflow-hidden border border-[#E879F9]/25 aspect-[16/9] shadow-xl">
                  <img
                    src="/src/assets/images/research_radiology_lab_1798207254292.jpg"
                    alt="Quantum Violet AI Research Laboratory"
                    className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#17132F] via-transparent to-transparent opacity-80" />
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#17132F]/90 border border-[#E879F9]/40 text-[10px] font-mono font-bold text-[#F0ABFC] uppercase tracking-wider flex items-center gap-1.5">
                    <Microscope className="w-3.5 h-3.5 text-[#E879F9]" />
                    <span>Quantum Violet</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white group-hover:text-[#F0ABFC] transition-colors">
                    Researcher
                  </h2>
                  <p className="text-xs text-[#E8EEFF]/80 leading-relaxed">
                    Scientific experimentation, dataset intelligence and model reliability evaluation.
                  </p>
                </div>
              </div>

              <div className="relative z-10 pt-4 border-t border-[#E879F9]/20 flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#E879F9]">Electric Blue &amp; Magenta</span>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#4776E6] via-[#E879F9] to-[#F0ABFC] text-[#17132F] text-xs font-bold shadow group-hover:brightness-110 transition-colors"
                >
                  <span>Enter Laboratory</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="max-w-7xl mx-auto w-full text-center text-xs text-[#71838C]">
          FractureGuard AI · Dual Authentication &amp; Specialized Role Palette Architecture
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. MEDICAL PROFESSIONAL LOGIN (ARCTIC CLINICAL PALETTE)
  // Palette: #101820 (Obsidian) | #7DD3FC (Glacier Blue) | #34D399 (Emerald) | #CBD5E1 (Silver) | #123B35 (Deep Forest)
  // =========================================================================
  if (authStep === 'DOCTOR_LOGIN') {
    return (
      <div className="min-h-screen bg-[#101820] text-[#CBD5E1] flex flex-col lg:flex-row font-sans overflow-hidden selection:bg-[#7DD3FC]/30">
        {/* LEFT PANEL — ARCTIC CLINICAL VISUAL EXPERIENCE (52% Width) */}
        <div className="lg:w-[52%] relative bg-gradient-to-br from-[#101820] via-[#123B35] to-[#101820] border-b lg:border-b-0 lg:border-r border-[#7DD3FC]/20 flex flex-col justify-between p-8 lg:p-12 overflow-hidden min-h-[500px]">
          {/* Glacier Blue & Emerald Radial Glow */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_75%_60%_at_30%_30%,rgba(125,211,252,0.18),transparent_70%),radial-gradient(ellipse_50%_50%_at_80%_80%,rgba(52,211,153,0.22),transparent)]"
          />

          {/* Top Header */}
          <div className="relative z-10 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setAuthStep('ENTRY')}
              className="inline-flex items-center gap-2 text-xs font-mono text-[#7DD3FC] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Switch Workspace</span>
            </button>
            <span className="px-3.5 py-1 rounded-full bg-[#123B35] border border-[#34D399]/40 font-mono text-xs text-[#34D399] font-bold">
              Arctic Clinical Workstation
            </span>
          </div>

          {/* Center Visual Radiograph & Scanning Animation */}
          <div className="relative z-10 my-8 space-y-6">
            <div className="relative rounded-3xl overflow-hidden border border-[#7DD3FC]/35 bg-[#101820] aspect-[16/9] shadow-2xl group">
              <img
                src="/src/assets/images/hero_radiograph_wrist_1798207251449.jpg"
                alt="Arctic Radiography Workstation"
                className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#7DD3FC] to-transparent shadow-[0_0_15px_#7DD3FC] animate-pulse top-1/2" />
              <div className="absolute top-[40%] left-[44%] w-[18%] h-[28%] border-2 border-[#34D399] bg-[#34D399]/15 rounded flex items-start p-1 shadow-[0_0_20px_rgba(52,211,153,0.4)]">
                <span className="text-[9px] font-mono font-bold bg-[#101820] text-[#34D399] px-1 rounded border border-[#34D399]/40">
                  Distal Radius Cortical Discontinuity
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                Precision Begins With Every Scan.
              </h1>
              <p className="text-xs sm:text-sm text-[#CBD5E1]/90 leading-relaxed max-w-xl">
                Access your clinical intelligence workspace for AI-assisted radiographic analysis and explainable fracture review.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 rounded-2xl bg-[#123B35]/60 border border-[#7DD3FC]/25 space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#7DD3FC]">
                  <Stethoscope className="w-3.5 h-3.5" />
                  <span>01 · RADIOGRAPHY</span>
                </div>
                <p className="text-[11px] text-[#CBD5E1]/70">AI-assisted screening.</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#123B35]/60 border border-[#34D399]/25 space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#34D399]">
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>02 · LOCALISATION</span>
                </div>
                <p className="text-[11px] text-[#CBD5E1]/70">Explainable ROI bounds.</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#123B35]/60 border border-[#7DD3FC]/25 space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#7DD3FC]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>03 · CLINICAL REVIEW</span>
                </div>
                <p className="text-[11px] text-[#CBD5E1]/70">Clinician verification.</p>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-4 border-t border-[#7DD3FC]/15 text-[11px] text-[#CBD5E1]/60">
            Clinical decision support prototype. Not a standalone diagnostic system.
          </div>
        </div>

        {/* RIGHT PANEL — CLINICAL LOGIN FORM (48% Width) */}
        <div className="lg:w-[48%] relative bg-[#101820] flex flex-col justify-between p-6 sm:p-10 lg:p-12 overflow-y-auto">
          <div className="max-w-md mx-auto w-full space-y-6 my-auto">
            <div className="space-y-1.5">
              <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-white">
                Clinical Workspace
              </h2>
              <p className="text-xs sm:text-sm text-[#CBD5E1]/70">
                Securely access your medical professional account.
              </p>
            </div>

            {demoLoadedMsg && (
              <div className="p-3 rounded-2xl bg-[#34D399]/15 border border-[#34D399]/40 text-xs font-bold text-[#34D399]">
                ✓ {demoLoadedMsg}
              </div>
            )}

            {/* Authentication Form Card */}
            <div className="bg-[#101820]/90 border border-[#34D399]/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 backdrop-blur-xl">
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="doctor-email"
                    className="block text-xs font-semibold text-[#CBD5E1] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="doctor-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="doctor@hospital.org"
                    className="w-full px-4 py-3 rounded-xl bg-[#0B1017] border border-[#7DD3FC]/20 text-xs sm:text-sm text-white placeholder:text-[#CBD5E1]/40 focus:border-[#34D399] focus:outline-none transition-colors"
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
                      htmlFor="doctor-password"
                      className="block text-xs font-semibold text-[#CBD5E1]"
                    >
                      Password
                    </label>
                    <Link to="/forgot-password" className="text-xs text-[#7DD3FC] hover:underline">
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <input
                      id="doctor-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      }}
                      placeholder="Enter password"
                      className="w-full pl-4 pr-11 py-3 rounded-xl bg-[#0B1017] border border-[#7DD3FC]/20 text-xs sm:text-sm text-white placeholder:text-[#CBD5E1]/40 focus:border-[#34D399] focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#CBD5E1]/60 hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p className="mt-1.5 text-xs text-[#F17886]" role="alert">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs text-[#CBD5E1]/70 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-[#7DD3FC]/30 bg-[#0B1017] accent-[#34D399] cursor-pointer"
                    />
                    <span>Remember me</span>
                  </label>
                  <Link to="/verify-email" className="text-xs text-[#CBD5E1]/60 hover:text-white">
                    Verify email
                  </Link>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="bg-[#123B35] border border-[#34D399] rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-white"
                  >
                    <AlertCircle className="w-4 h-4 text-[#7DD3FC] shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#7DD3FC] to-[#34D399] text-[#101820] text-xs font-bold shadow-lg disabled:opacity-60 transition-all inline-flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <Stethoscope className="w-4 h-4" />
                      <span>Enter Clinical Workspace</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Demo Explorer Link */}
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setShowDemoModal(true)}
                className="inline-flex items-center gap-1.5 text-xs font-mono text-[#7DD3FC] hover:underline cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Exploring FractureGuard AI? Explore Demo Access</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. RESEARCHER LOGIN (QUANTUM VIOLET PALETTE)
  // Palette: #17132F (Deep Indigo) | #4776E6 (Electric Blue) | #E879F9 (Neon Magenta) | #F0ABFC (Soft Pink) | #E8EEFF (Ice White)
  // =========================================================================
  return (
    <div className="min-h-screen bg-[#17132F] text-[#E8EEFF] flex flex-col lg:flex-row font-sans overflow-hidden selection:bg-[#E879F9]/30">
      {/* LEFT PANEL — QUANTUM VIOLET SCIENTIFIC EXPERIENCE (52% Width) */}
      <div className="lg:w-[52%] relative bg-gradient-to-br from-[#17132F] via-[#2A1F4D] to-[#17132F] border-b lg:border-b-0 lg:border-r border-[#E879F9]/25 flex flex-col justify-between p-8 lg:p-12 overflow-hidden min-h-[500px]">
        {/* Neon Magenta & Soft Pink Atmospheric Glow */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_75%_60%_at_30%_30%,rgba(232,121,249,0.22),transparent_70%),radial-gradient(ellipse_50%_50%_at_80%_80%,rgba(71,118,230,0.25),transparent)]"
        />

        {/* Top Header */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setAuthStep('ENTRY')}
            className="inline-flex items-center gap-2 text-xs font-mono text-[#F0ABFC] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Switch Workspace</span>
          </button>
          <span className="px-3.5 py-1 rounded-full bg-[#2A1F4D] border border-[#E879F9]/40 font-mono text-xs text-[#F0ABFC] font-bold">
            Quantum Violet Research Lab
          </span>
        </div>

        {/* Center Visual AI Research Lab Image & Light Trails */}
        <div className="relative z-10 my-8 space-y-6">
          <div className="relative rounded-3xl overflow-hidden border border-[#E879F9]/35 bg-[#17132F] aspect-[16/9] shadow-2xl group">
            <img
              src="/src/assets/images/research_radiology_lab_1798207254292.jpg"
              alt="Quantum Violet AI Research Laboratory"
              className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#17132F] via-transparent to-transparent opacity-80" />
            <div className="absolute bottom-4 left-4 px-3.5 py-1 rounded-full bg-[#17132F]/90 border border-[#4776E6]/50 text-[10px] font-mono text-[#E8EEFF] font-bold">
              Neural Topology &amp; Calibration
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-extrabold text-white leading-tight">
              Explore the Science Behind Intelligence.
            </h1>
            <p className="text-xs sm:text-sm text-[#E8EEFF]/80 leading-relaxed max-w-xl">
              Investigate medical imaging datasets, model behaviour, reliability and uncertainty through your research workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 rounded-2xl bg-[#2A1F4D]/60 border border-[#E879F9]/25 space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#F0ABFC]">
                <Database className="w-3.5 h-3.5" />
                <span>01 · DATASETS</span>
              </div>
              <p className="text-[11px] text-[#E8EEFF]/70">Cohort curation.</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#2A1F4D]/60 border border-[#4776E6]/25 space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#4776E6]">
                <Cpu className="w-3.5 h-3.5" />
                <span>02 · MODELS</span>
              </div>
              <p className="text-[11px] text-[#E8EEFF]/70">Architecture registry.</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#2A1F4D]/60 border border-[#E879F9]/25 space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#F0ABFC]">
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>03 · RELIABILITY</span>
              </div>
              <p className="text-[11px] text-[#E8EEFF]/70">ECE &amp; calibration logs.</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 pt-4 border-t border-[#E879F9]/15 text-[11px] text-[#E8EEFF]/60">
          Reproducible medical AI research laboratory.
        </div>
      </div>

      {/* RIGHT PANEL — RESEARCHER LOGIN FORM (48% Width) */}
      <div className="lg:w-[48%] relative bg-[#17132F] flex flex-col justify-between p-6 sm:p-10 lg:p-12 overflow-y-auto">
        <div className="max-w-md mx-auto w-full space-y-6 my-auto">
          <div className="space-y-1.5">
            <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-white">
              Research Laboratory
            </h2>
            <p className="text-xs sm:text-sm text-[#E8EEFF]/70">
              Sign in to access your AI research environment.
            </p>
          </div>

          {demoLoadedMsg && (
            <div className="p-3 rounded-2xl bg-[#E879F9]/20 border border-[#E879F9]/40 text-xs font-bold text-[#F0ABFC]">
              ✓ {demoLoadedMsg}
            </div>
          )}

          <div className="bg-[#2A1F4D]/90 border border-[#E879F9]/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 backdrop-blur-xl">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="res-email" className="block text-xs font-semibold text-[#E8EEFF] mb-1.5">
                  Email Address
                </label>
                <input
                  id="res-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="researcher@lab.org"
                  className="w-full px-4 py-3 rounded-xl bg-[#17132F] border border-[#E879F9]/25 text-xs sm:text-sm text-white placeholder:text-[#E8EEFF]/40 focus:border-[#F0ABFC] focus:outline-none transition-colors font-sans"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="res-password" className="block text-xs font-semibold text-[#E8EEFF]">
                    Password
                  </label>
                  <Link to="/forgot-password" className="text-xs text-[#F0ABFC] hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="res-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-4 pr-11 py-3 rounded-xl bg-[#17132F] border border-[#E879F9]/25 text-xs sm:text-sm text-white placeholder:text-[#E8EEFF]/40 focus:border-[#F0ABFC] focus:outline-none transition-colors font-sans"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#E8EEFF]/60 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-[#E8EEFF]/70 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-[#E879F9]/30 bg-[#17132F] accent-[#E879F9] cursor-pointer"
                  />
                  <span>Remember me</span>
                </label>
              </div>

              {formError && (
                <div role="alert" className="bg-[#2A1F4D] border border-[#E879F9] rounded-xl p-3.5 text-xs text-white flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-[#E879F9] shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#4776E6] via-[#E879F9] to-[#F0ABFC] text-[#17132F] text-xs font-bold shadow-lg disabled:opacity-60 transition-all inline-flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <Microscope className="w-4 h-4" />
                    <span>Enter Research Laboratory</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => setShowDemoModal(true)}
              className="inline-flex items-center gap-1.5 text-xs font-mono text-[#F0ABFC] hover:underline cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Exploring FractureGuard AI? Explore Demo Access</span>
            </button>
          </div>
        </div>
      </div>

      {/* Demo Credentials Explorer Modal */}
      {showDemoModal && (
        <div className="fixed inset-0 z-50 bg-[#100A08]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#142635] border border-[#7DD3FC]/40 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-5 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#7DD3FC] uppercase">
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

            <div className="space-y-4">
              {/* Doctor Option */}
              <div className="p-4 rounded-2xl bg-[#0B1C28] border border-[#7DD3FC]/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#7DD3FC] flex items-center gap-1.5">
                    <Stethoscope className="w-4 h-4 text-[#34D399]" />
                    Medical Professional Demo
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowDoctorDemoPass((prev) => !prev)}
                    className="text-[11px] font-mono text-[#7DD3FC] hover:underline cursor-pointer"
                  >
                    {showDoctorDemoPass ? 'Hide Password' : 'Reveal Password'}
                  </button>
                </div>
                <div className="text-[11px] font-mono text-[#CBD5E1] space-y-1 bg-[#101820] p-2.5 rounded-xl">
                  <p>Email: <strong className="text-white">doctor.demo@fractureguard.ai</strong></p>
                  <p>Password: <strong className="text-[#34D399]">{showDoctorDemoPass ? 'FGDoctor@2026' : '••••••••••••'}</strong></p>
                </div>
                <button
                  type="button"
                  onClick={() => handleApplyDemoCredentials('doctor')}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#7DD3FC] to-[#34D399] text-[#101820] text-xs font-bold cursor-pointer hover:brightness-110 transition-all"
                >
                  Use Demo Account (Doctor)
                </button>
              </div>

              {/* Researcher Option */}
              <div className="p-4 rounded-2xl bg-[#0B1C28] border border-[#E879F9]/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#F0ABFC] flex items-center gap-1.5">
                    <Microscope className="w-4 h-4 text-[#E879F9]" />
                    Researcher Demo
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowResearchDemoPass((prev) => !prev)}
                    className="text-[11px] font-mono text-[#F0ABFC] hover:underline cursor-pointer"
                  >
                    {showResearchDemoPass ? 'Hide Password' : 'Reveal Password'}
                  </button>
                </div>
                <div className="text-[11px] font-mono text-[#E8EEFF] space-y-1 bg-[#17132F] p-2.5 rounded-xl">
                  <p>Email: <strong className="text-white">researcher.demo@fractureguard.ai</strong></p>
                  <p>Password: <strong className="text-[#F0ABFC]">{showResearchDemoPass ? 'FGResearch@2026' : '••••••••••••'}</strong></p>
                </div>
                <button
                  type="button"
                  onClick={() => handleApplyDemoCredentials('researcher')}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#4776E6] via-[#E879F9] to-[#F0ABFC] text-[#17132F] text-xs font-bold cursor-pointer hover:brightness-110 transition-all"
                >
                  Use Demo Account (Researcher)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
