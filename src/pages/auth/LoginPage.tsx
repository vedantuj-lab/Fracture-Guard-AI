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
    setAuthStep(type === 'doctor' ? 'DOCTOR_LOGIN' : 'RESEARCHER_LOGIN');
  };

  // =========================================================================
  // 1. AUTHENTICATION ENTRY STEP (Two Large Role Chooser Cards)
  // =========================================================================
  if (authStep === 'ENTRY') {
    return (
      <div className="min-h-screen bg-[#100A08] text-[#F4F5F3] flex flex-col justify-between p-6 sm:p-12 font-sans selection:bg-[#F5BD83]/30">
        {/* Top Header */}
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-4">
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
          <span className="px-3.5 py-1 rounded-full bg-[#142635] border border-[#F5BD83]/20 font-mono text-xs text-[#F5BD83]">
            Workspace Gateway
          </span>
        </div>

        {/* Center Content: Entry Title & Two Distinct Cards */}
        <div className="max-w-5xl mx-auto w-full my-auto py-12 space-y-10">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              Enter Your Intelligence Workspace
            </h1>
            <p className="text-sm sm:text-base text-[#AAB8C0] leading-relaxed">
              Choose your workspace to access the specialized tools designed for your role.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
            {/* CARD 1: MEDICAL PROFESSIONAL */}
            <div
              onClick={() => setAuthStep('DOCTOR_LOGIN')}
              className="group relative rounded-3xl overflow-hidden border border-[#F5BD83]/30 bg-gradient-to-b from-[#15100F] via-[#1A141D] to-[#100A08] p-8 flex flex-col justify-between space-y-8 shadow-[0_20px_50px_rgba(245,189,131,0.1)] hover:shadow-[0_20px_60px_rgba(245,189,131,0.25)] hover:border-[#F5BD83] transition-all duration-500 cursor-pointer transform hover:-translate-y-1"
            >
              <div className="relative z-10 space-y-4">
                <div className="relative rounded-2xl overflow-hidden border border-[#F5BD83]/25 aspect-[16/9] shadow-xl">
                  <img
                    src="/src/assets/images/hero_radiograph_wrist_1798207251449.jpg"
                    alt="Clinical Radiography Intelligence"
                    className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#15100F] via-transparent to-transparent opacity-80" />
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#15100F]/90 border border-[#F5BD83]/40 text-[10px] font-mono font-bold text-[#F5BD83] uppercase tracking-wider flex items-center gap-1.5">
                    <Stethoscope className="w-3.5 h-3.5" />
                    <span>Clinical Workstation</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white group-hover:text-[#F5BD83] transition-colors">
                    Medical Professional
                  </h2>
                  <p className="text-xs text-[#AAB8C0] leading-relaxed">
                    AI-assisted radiographic analysis, clinical review and explainable fracture intelligence.
                  </p>
                </div>
              </div>

              <div className="relative z-10 pt-4 border-t border-[#F5BD83]/20 flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#42D7B0]">Amber &amp; Teal Palette</span>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F5BD83] text-[#15100F] text-xs font-bold shadow group-hover:bg-[#F2A65A] transition-colors"
                >
                  <span>Enter Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* CARD 2: RESEARCHER */}
            <div
              onClick={() => setAuthStep('RESEARCHER_LOGIN')}
              className="group relative rounded-3xl overflow-hidden border border-[#A99AEF]/30 bg-gradient-to-b from-[#11182B] via-[#191938] to-[#100A08] p-8 flex flex-col justify-between space-y-8 shadow-[0_20px_50px_rgba(169,154,239,0.1)] hover:shadow-[0_20px_60px_rgba(169,154,239,0.25)] hover:border-[#A99AEF] transition-all duration-500 cursor-pointer transform hover:-translate-y-1"
            >
              <div className="relative z-10 space-y-4">
                <div className="relative rounded-2xl overflow-hidden border border-[#A99AEF]/25 aspect-[16/9] shadow-xl">
                  <img
                    src="/src/assets/images/research_radiology_lab_1798207254292.jpg"
                    alt="Scientific AI Research Laboratory"
                    className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#11182B] via-transparent to-transparent opacity-80" />
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#11182B]/90 border border-[#A99AEF]/40 text-[10px] font-mono font-bold text-[#A99AEF] uppercase tracking-wider flex items-center gap-1.5">
                    <Microscope className="w-3.5 h-3.5" />
                    <span>Research Laboratory</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white group-hover:text-[#A99AEF] transition-colors">
                    Researcher
                  </h2>
                  <p className="text-xs text-[#AAB8C0] leading-relaxed">
                    Scientific experimentation, dataset intelligence and model reliability evaluation.
                  </p>
                </div>
              </div>

              <div className="relative z-10 pt-4 border-t border-[#A99AEF]/20 flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#19C8E5]">Lavender &amp; Cyan Palette</span>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#A99AEF] text-[#11182B] text-xs font-bold shadow group-hover:bg-[#9684E8] transition-colors"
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
          FractureGuard AI · Unified Authentication &amp; Role-Scoped Intelligence Gateway
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. MEDICAL PROFESSIONAL LOGIN (Amber #F5BD83 + Burgundy #803D4A + Teal #42D7B0)
  // =========================================================================
  if (authStep === 'DOCTOR_LOGIN') {
    return (
      <div className="min-h-screen bg-[#15100F] text-[#F4F0E9] flex flex-col lg:flex-row font-sans overflow-hidden selection:bg-[#F5BD83]/30">
        {/* LEFT PANEL — MEDICAL VISUAL EXPERIENCE (52% Width) */}
        <div className="lg:w-[52%] relative bg-gradient-to-br from-[#15100F] via-[#21161D] to-[#15100F] border-b lg:border-b-0 lg:border-r border-[#F5BD83]/20 flex flex-col justify-between p-8 lg:p-12 overflow-hidden min-h-[500px]">
          {/* Warm Amber & Burgundy Radial Lighting */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_75%_60%_at_30%_30%,rgba(245,189,131,0.18),transparent_70%),radial-gradient(ellipse_50%_50%_at_80%_80%,rgba(128,61,74,0.35),transparent)]"
          />

          {/* Top Brand Header */}
          <div className="relative z-10 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setAuthStep('ENTRY')}
              className="inline-flex items-center gap-2 text-xs font-mono text-[#F5BD83] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Switch Role</span>
            </button>
            <span className="px-3 py-1 rounded-full bg-[#803D4A]/40 border border-[#F5BD83]/30 font-mono text-xs text-[#F5BD83]">
              Clinical Radiography Station
            </span>
          </div>

          {/* Center Visual Radiograph & Scanning Animation */}
          <div className="relative z-10 my-8 space-y-6">
            <div className="relative rounded-3xl overflow-hidden border border-[#F5BD83]/30 bg-[#15100F] aspect-[16/9] shadow-2xl group">
              <img
                src="/src/assets/images/hero_radiograph_wrist_1798207251449.jpg"
                alt="Medical Radiography Study"
                className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#42D7B0] to-transparent shadow-[0_0_15px_#42D7B0] animate-pulse top-1/2" />
              <div className="absolute top-[40%] left-[44%] w-[18%] h-[28%] border-2 border-[#F5BD83] bg-[#F5BD83]/15 rounded flex items-start p-1 shadow-[0_0_20px_rgba(245,189,131,0.4)]">
                <span className="text-[9px] font-mono font-bold bg-[#15100F] text-[#F5BD83] px-1 rounded border border-[#F5BD83]/40">
                  Cortical Discontinuity
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                Clinical Intelligence.<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F5BD83] via-[#F4F0E9] to-[#42D7B0]">
                  Beyond Conventional Imaging.
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-[#F4F0E9]/80 leading-relaxed max-w-xl">
                Explore AI-assisted fracture analysis, anatomical localisation and uncertainty-aware clinical review.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 rounded-2xl bg-[#803D4A]/30 border border-[#F5BD83]/20 space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#F5BD83]">
                  <Stethoscope className="w-3.5 h-3.5" />
                  <span>01 · RADIOGRAPHY</span>
                </div>
                <p className="text-[11px] text-[#F4F0E9]/70">AI-assisted screening.</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#803D4A]/30 border border-[#42D7B0]/20 space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#42D7B0]">
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>02 · LOCALISATION</span>
                </div>
                <p className="text-[11px] text-[#F4F0E9]/70">2D ROI bounding box.</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#803D4A]/30 border border-[#F5BD83]/20 space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#F5BD83]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>03 · CLINICAL REVIEW</span>
                </div>
                <p className="text-[11px] text-[#F4F0E9]/70">Clinician verification.</p>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-4 border-t border-[#F5BD83]/15 text-[11px] text-[#F4F0E9]/60">
            Clinical decision support prototype. Not a standalone diagnostic system.
          </div>
        </div>

        {/* RIGHT PANEL — DOCTOR LOGIN FORM (48% Width) */}
        <div className="lg:w-[48%] relative bg-[#15100F] flex flex-col justify-between p-6 sm:p-10 lg:p-12 overflow-y-auto">
          <div className="max-w-md mx-auto w-full space-y-6 my-auto">
            <div className="space-y-1.5">
              <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-white">
                Welcome, Medical Professional
              </h2>
              <p className="text-xs sm:text-sm text-[#F4F0E9]/70">
                Access your clinical radiography workspace.
              </p>
            </div>

            {/* Authentication Form Card */}
            <div className="bg-[#21161D] border border-[#F5BD83]/25 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 backdrop-blur-xl">
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="doctor-email"
                    className="block text-xs font-semibold text-[#F4F0E9] mb-1.5"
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
                    className="w-full px-4 py-3 rounded-xl bg-[#15100F] border border-[#F5BD83]/20 text-xs sm:text-sm text-white placeholder:text-[#F4F0E9]/40 focus:border-[#F5BD83] focus:outline-none transition-colors"
                  />
                  {fieldErrors.email && (
                    <p className="mt-1.5 text-xs text-[#803D4A]" role="alert">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="doctor-password"
                      className="block text-xs font-semibold text-[#F4F0E9]"
                    >
                      Password
                    </label>
                    <Link to="/forgot-password" className="text-xs text-[#F5BD83] hover:underline">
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
                      className="w-full pl-4 pr-11 py-3 rounded-xl bg-[#15100F] border border-[#F5BD83]/20 text-xs sm:text-sm text-white placeholder:text-[#F4F0E9]/40 focus:border-[#F5BD83] focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#F4F0E9]/60 hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p className="mt-1.5 text-xs text-[#803D4A]" role="alert">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs text-[#F4F0E9]/70 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-[#F5BD83]/30 bg-[#15100F] accent-[#F5BD83] cursor-pointer"
                    />
                    <span>Remember me</span>
                  </label>
                  <Link to="/verify-email" className="text-xs text-[#F4F0E9]/60 hover:text-white">
                    Verify email
                  </Link>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="bg-[#803D4A]/30 border border-[#803D4A] rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-white"
                  >
                    <AlertCircle className="w-4 h-4 text-[#F5BD83] shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#F5BD83] via-[#F2A65A] to-[#F4F0E9] text-[#15100F] text-xs font-bold shadow-lg disabled:opacity-60 transition-all inline-flex items-center justify-center gap-2 cursor-pointer mt-2"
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
                className="inline-flex items-center gap-1.5 text-xs font-mono text-[#F5BD83] hover:underline cursor-pointer"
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
  // 3. RESEARCHER LOGIN (Lavender #A99AEF + Cyan #19C8E5 + Violet #55418B + Mint #72DCC1)
  // =========================================================================
  return (
    <div className="min-h-screen bg-[#11182B] text-[#F7F5FA] flex flex-col lg:flex-row font-sans overflow-hidden selection:bg-[#A99AEF]/30">
      {/* LEFT PANEL — SCIENTIFIC RESEARCH VISUAL (52% Width) */}
      <div className="lg:w-[52%] relative bg-gradient-to-br from-[#11182B] via-[#1A1838] to-[#11182B] border-b lg:border-b-0 lg:border-r border-[#A99AEF]/25 flex flex-col justify-between p-8 lg:p-12 overflow-hidden min-h-[500px]">
        {/* Violet & Cyan Atmospheric Radial Glow */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_75%_60%_at_30%_30%,rgba(169,154,239,0.2),transparent_70%),radial-gradient(ellipse_50%_50%_at_80%_80%,rgba(25,200,229,0.18),transparent)]"
        />

        {/* Top Header */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setAuthStep('ENTRY')}
            className="inline-flex items-center gap-2 text-xs font-mono text-[#A99AEF] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Switch Role</span>
          </button>
          <span className="px-3 py-1 rounded-full bg-[#55418B]/50 border border-[#A99AEF]/30 font-mono text-xs text-[#A99AEF]">
            Scientific AI Research Lab
          </span>
        </div>

        {/* Center Visual AI Research Lab Image & Light Trails */}
        <div className="relative z-10 my-8 space-y-6">
          <div className="relative rounded-3xl overflow-hidden border border-[#A99AEF]/30 bg-[#11182B] aspect-[16/9] shadow-2xl group">
            <img
              src="/src/assets/images/research_radiology_lab_1798207254292.jpg"
              alt="Scientific AI Research Laboratory"
              className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#11182B] via-transparent to-transparent opacity-80" />
            <div className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-[#11182B]/90 border border-[#19C8E5]/40 text-[10px] font-mono text-[#19C8E5] font-bold">
              Neural Network Topology
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-extrabold text-white leading-tight">
              Investigate Intelligence.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#A99AEF] via-[#19C8E5] to-[#72DCC1]">
                Measure Reliability.
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-[#F7F5FA]/80 leading-relaxed max-w-xl">
              Explore datasets, model behaviour, evaluation experiments and uncertainty-aware medical AI research.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 rounded-2xl bg-[#55418B]/30 border border-[#A99AEF]/20 space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#A99AEF]">
                <Database className="w-3.5 h-3.5" />
                <span>01 · DATASETS</span>
              </div>
              <p className="text-[11px] text-[#F7F5FA]/70">Cohort curation.</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#55418B]/30 border border-[#19C8E5]/20 space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#19C8E5]">
                <Cpu className="w-3.5 h-3.5" />
                <span>02 · MODELS</span>
              </div>
              <p className="text-[11px] text-[#F7F5FA]/70">Architecture registry.</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#55418B]/30 border border-[#72DCC1]/20 space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#72DCC1]">
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>03 · RELIABILITY</span>
              </div>
              <p className="text-[11px] text-[#F7F5FA]/70">Calibration &amp; reports.</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 pt-4 border-t border-[#A99AEF]/15 text-[11px] text-[#F7F5FA]/60">
          Reproducible medical AI research workbench.
        </div>
      </div>

      {/* RIGHT PANEL — RESEARCHER LOGIN FORM (48% Width) */}
      <div className="lg:w-[48%] relative bg-[#11182B] flex flex-col justify-between p-6 sm:p-10 lg:p-12 overflow-y-auto">
        <div className="max-w-md mx-auto w-full space-y-6 my-auto">
          <div className="space-y-1.5">
            <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-white">
              Welcome, Researcher
            </h2>
            <p className="text-xs sm:text-sm text-[#F7F5FA]/70">
              Access your scientific research laboratory.
            </p>
          </div>

          <div className="bg-[#1A1838] border border-[#A99AEF]/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 backdrop-blur-xl">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="res-email" className="block text-xs font-semibold text-[#F7F5FA] mb-1.5">
                  Email Address
                </label>
                <input
                  id="res-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="researcher@lab.org"
                  className="w-full px-4 py-3 rounded-xl bg-[#11182B] border border-[#A99AEF]/20 text-xs sm:text-sm text-white placeholder:text-[#F7F5FA]/40 focus:border-[#A99AEF] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="res-password" className="block text-xs font-semibold text-[#F7F5FA]">
                    Password
                  </label>
                  <Link to="/forgot-password" className="text-xs text-[#A99AEF] hover:underline">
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
                    className="w-full pl-4 pr-11 py-3 rounded-xl bg-[#11182B] border border-[#A99AEF]/20 text-xs sm:text-sm text-white placeholder:text-[#F7F5FA]/40 focus:border-[#A99AEF] focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#F7F5FA]/60 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-[#F7F5FA]/70 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-[#A99AEF]/30 bg-[#11182B] accent-[#A99AEF] cursor-pointer"
                  />
                  <span>Remember me</span>
                </label>
              </div>

              {formError && (
                <div role="alert" className="bg-[#55418B]/40 border border-[#A99AEF] rounded-xl p-3.5 text-xs text-white flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-[#A99AEF] shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#A99AEF] via-[#19C8E5] to-[#72DCC1] text-[#11182B] text-xs font-bold shadow-lg disabled:opacity-60 transition-all inline-flex items-center justify-center gap-2 cursor-pointer mt-2"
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
              className="inline-flex items-center gap-1.5 text-xs font-mono text-[#A99AEF] hover:underline cursor-pointer"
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
          <div className="bg-[#142635] border border-[#A99AEF]/40 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-5 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#A99AEF] uppercase">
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

            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-[#0B1C28] border border-[#F5BD83]/30 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[#F5BD83]">Medical Professional Demo</p>
                  <p className="text-[11px] font-mono text-[#71838C]">doctor.demo@fractureguard.ai</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleApplyDemoCredentials('doctor')}
                  className="px-4 py-2 rounded-xl bg-[#F5BD83] text-[#100A08] text-xs font-bold shrink-0 cursor-pointer"
                >
                  Doctor Demo
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B1C28] border border-[#A99AEF]/30 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[#A99AEF]">Researcher Demo</p>
                  <p className="text-[11px] font-mono text-[#71838C]">researcher.demo@fractureguard.ai</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleApplyDemoCredentials('researcher')}
                  className="px-4 py-2 rounded-xl bg-[#A99AEF] text-[#100A08] text-xs font-bold shrink-0 cursor-pointer"
                >
                  Researcher Demo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
