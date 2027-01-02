import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import {
  authService,
  AuthServiceError,
  isRegistrationEnabled,
} from '../../services/authService';
import { UserRole } from '../../types/auth';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterPage() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [institution, setInstitution] = useState('');
  const [role, setRole] = useState<Exclude<UserRole, 'ADMIN'>>('MEDICAL_PROFESSIONAL');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptDisclaimer, setAcceptDisclaimer] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  if (!isRegistrationEnabled) {
    return (
      <section className="min-h-[calc(100vh-5rem)] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-[#100A08] text-[#F4F5F3]">
        <div className="max-w-md mx-auto bg-[#142635] border border-white/10 rounded-3xl p-8 space-y-4 text-center">
          <p className="text-xs font-mono text-[#F5BD83] uppercase tracking-wider font-bold">
            Registration Restricted
          </p>
          <h1 className="text-2xl font-bold text-white">
            Public Registration Is Disabled
          </h1>
          <p className="text-sm text-[#AAB8C0] leading-relaxed">
            Account provisioning is managed by your institutional administrator. Please sign in with an existing account or contact support.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link
              to="/login"
              className="px-5 py-2.5 rounded-xl bg-[#F5BD83] text-[#100A08] text-sm font-bold shadow hover:brightness-110 transition-all"
            >
              Back to Sign In
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const passwordRules = {
    length: password.length >= 8,
    upperLower: /[A-Z]/.test(password) && /[a-z]/.test(password),
    number: /\d/.test(password),
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      errors.fullName = 'Enter your full name.';
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      errors.email = 'Enter a valid institutional email address.';
    }
    if (institution.trim().length < 2) {
      errors.institution = 'Enter your hospital, clinic, or research affiliation.';
    }
    if (!passwordRules.length || !passwordRules.upperLower || !passwordRules.number) {
      errors.password =
        'Password must be at least 8 characters and include uppercase, lowercase, and a digit.';
    }
    if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    if (!acceptDisclaimer) {
      errors.acceptDisclaimer =
        'Confirm you understand the research-use scope and privacy terms.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await authService.register({
        fullName,
        email,
        password,
        role,
        institution,
      });
      navigate('/login?verified=success', { replace: true });
    } catch (err) {
      if (err instanceof AuthServiceError) {
        setFormError(err.message);
      } else {
        setFormError('Unable to complete registration. Please check inputs and try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="min-h-[calc(100vh-5rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#100A08] text-[#F4F5F3]">
      <div className="w-full max-w-lg space-y-6">
        <div className="space-y-2 text-center">
          <p className="text-xs font-mono tracking-wider text-[#F5BD83] uppercase font-bold">
            Account Provisioning
          </p>
          <h1 className="text-3xl font-extrabold text-white">
            Join FractureGuard AI
          </h1>
          <p className="text-sm text-[#AAB8C0]">
            Register as a Medical Professional or Researcher. Administrator roles are provisioned strictly on the backend.
          </p>
        </div>

        {/* REGISTRATION FORM CARD */}
        <div className="bg-[#142635] border border-white/10 rounded-3xl p-7 sm:p-9 shadow-2xl space-y-6 backdrop-blur-xl">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="reg-fullname"
                  className="block text-xs font-semibold text-[#F4F5F3] mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="reg-fullname"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Dr. Elena Rostova"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1C28] border border-white/10 text-xs text-white placeholder:text-[#71838C] focus:border-[#F5BD83] focus:outline-none transition-colors"
                />
                {fieldErrors.fullName && (
                  <p className="mt-1 text-xs text-[#F17886]" role="alert">
                    {fieldErrors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-role"
                  className="block text-xs font-semibold text-[#F4F5F3] mb-1.5"
                >
                  Account Role
                </label>
                <select
                  id="reg-role"
                  value={role}
                  onChange={(e) =>
                    setRole(e.target.value as Exclude<UserRole, 'ADMIN'>)
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1C28] border border-white/10 text-xs text-white focus:border-[#F5BD83] focus:outline-none transition-colors"
                >
                  <option value="MEDICAL_PROFESSIONAL">
                    Medical Professional
                  </option>
                  <option value="RESEARCHER">Researcher</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-semibold text-[#F4F5F3] mb-1.5"
              >
                Institutional Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="elena.rostova@hospital.org"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1C28] border border-white/10 text-xs text-white placeholder:text-[#71838C] focus:border-[#F5BD83] focus:outline-none transition-colors"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-[#F17886]" role="alert">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-institution"
                className="block text-xs font-semibold text-[#F4F5F3] mb-1.5"
              >
                Hospital / Research Institution
              </label>
              <input
                id="reg-institution"
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="St. Jude Orthopedic Center"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1C28] border border-white/10 text-xs text-white placeholder:text-[#71838C] focus:border-[#F5BD83] focus:outline-none transition-colors"
              />
              {fieldErrors.institution && (
                <p className="mt-1 text-xs text-[#F17886]" role="alert">
                  {fieldErrors.institution}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-xs font-semibold text-[#F4F5F3] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#0B1C28] border border-white/10 text-xs text-white placeholder:text-[#71838C] focus:border-[#F5BD83] focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#71838C] hover:text-white cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-[#F17886]" role="alert">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-confirmpassword"
                  className="block text-xs font-semibold text-[#F4F5F3] mb-1.5"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="reg-confirmpassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#0B1C28] border border-white/10 text-xs text-white placeholder:text-[#71838C] focus:border-[#F5BD83] focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#71838C] hover:text-white cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-xs text-[#F17886]" role="alert">
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>
            </div>

            {/* Password Strength Checklist */}
            <div className="p-3 rounded-xl bg-[#0B1C28] border border-white/10 space-y-1.5 text-[11px]">
              <span className="font-mono text-[#F5BD83] font-bold">Password Strength Requirements:</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[#AAB8C0]">
                <span className={passwordRules.length ? 'text-[#42D7B0]' : ''}>
                  ✓ 8+ Characters
                </span>
                <span className={passwordRules.upperLower ? 'text-[#42D7B0]' : ''}>
                  ✓ Upper &amp; Lowercase
                </span>
                <span className={passwordRules.number ? 'text-[#42D7B0]' : ''}>
                  ✓ Contains Digit
                </span>
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#AAB8C0] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={acceptDisclaimer}
                onChange={(e) => setAcceptDisclaimer(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded border-white/20 bg-[#0B1C28] accent-[#F5BD83]"
              />
              <span>
                I understand FractureGuard AI is a clinical decision-support &amp; research evaluation prototype.
              </span>
            </label>
            {fieldErrors.acceptDisclaimer && (
              <p className="text-xs text-[#F17886]" role="alert">
                {fieldErrors.acceptDisclaimer}
              </p>
            )}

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
              className="w-full py-3.5 px-4 rounded-xl bg-[#F5BD83] hover:bg-[#F2A65A] text-[#100A08] text-xs font-bold shadow-lg disabled:opacity-60 transition-all inline-flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Registering Account...</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Create Account</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between gap-4 text-xs text-[#AAB8C0]">
            <span>Already registered?</span>
            <Link
              to="/login"
              className="inline-flex items-center gap-1 text-[#F5BD83] hover:underline font-semibold"
            >
              <span>Sign In</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
