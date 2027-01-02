import { FormEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
} from 'lucide-react';
import { authService, AuthServiceError } from '../../services/authService';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialToken = searchParams.get('token') ?? '';
  const [token, setToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');

  const passwordRules = {
    length: newPassword.length >= 10,
    upperLower: /[A-Z]/.test(newPassword) && /[a-z]/.test(newPassword),
    number: /\d/.test(newPassword),
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (token.trim().length < 6) {
      errors.token = 'A valid password reset token is required.';
    }
    if (!passwordRules.length || !passwordRules.upperLower || !passwordRules.number) {
      errors.newPassword =
        'Password must be at least 10 characters and include uppercase, lowercase, and a digit.';
    }
    if (confirmPassword !== newPassword) {
      errors.confirmPassword = 'Passwords do not match.';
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
      await authService.resetPassword({ token, newPassword });
      navigate('/login?reset=success', { replace: true });
    } catch (err) {
      if (err instanceof AuthServiceError) {
        setFormError(err.message);
      } else {
        setFormError('Unable to reset password.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="min-h-[calc(100vh-5rem)] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-[#100A08] text-[#F4F5F3]">
      <div className="max-w-lg mx-auto w-full space-y-6">
        <div className="space-y-2 text-center">
          <p className="text-xs font-mono tracking-wider text-[#F5BD83] uppercase font-bold">
            Credential Update
          </p>
          <h1 className="text-3xl font-extrabold text-white">
            Reset Your Password
          </h1>
          <p className="text-sm text-[#AAB8C0]">
            Choose a strong new password to restore access to your FractureGuard AI account.
          </p>
        </div>

        <div className="bg-[#142635] border border-white/10 rounded-3xl p-7 sm:p-9 shadow-2xl backdrop-blur-xl">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="reset-token"
                className="block text-xs font-semibold text-[#F4F5F3] mb-1.5"
              >
                Reset Token
              </label>
              <input
                id="reset-token"
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste reset token from email link"
                className="w-full px-4 py-3 rounded-xl bg-[#0B1C28] border border-white/10 text-xs sm:text-sm font-mono text-white placeholder:text-[#71838C] focus:border-[#F5BD83] focus:outline-none transition-colors"
              />
              {fieldErrors.token && (
                <p className="mt-1.5 text-xs text-[#F17886]" role="alert">
                  {fieldErrors.token}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reset-new-password"
                className="block text-xs font-semibold text-[#F4F5F3] mb-1.5"
              >
                New Password
              </label>
              <div className="relative">
                <input
                  id="reset-new-password"
                  type={showNewPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 10 characters"
                  className="w-full pl-4 pr-11 py-3 rounded-xl bg-[#0B1C28] border border-white/10 text-xs sm:text-sm text-white placeholder:text-[#71838C] focus:border-[#F5BD83] focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#71838C] hover:text-white cursor-pointer"
                >
                  {showNewPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {fieldErrors.newPassword && (
                <p className="mt-1.5 text-xs text-[#F17886]" role="alert">
                  {fieldErrors.newPassword}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reset-confirm-password"
                className="block text-xs font-semibold text-[#F4F5F3] mb-1.5"
              >
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  id="reset-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full pl-4 pr-11 py-3 rounded-xl bg-[#0B1C28] border border-white/10 text-xs sm:text-sm text-white placeholder:text-[#71838C] focus:border-[#F5BD83] focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#71838C] hover:text-white cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <p className="mt-1.5 text-xs text-[#F17886]" role="alert">
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>

            <div className="bg-[#0B1C28] border border-white/10 rounded-2xl p-4 space-y-1.5 text-xs">
              <p
                className={`flex items-center gap-2 ${
                  passwordRules.length ? 'text-[#42D7B0]' : 'text-[#AAB8C0]'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>At least 10 characters</span>
              </p>
              <p
                className={`flex items-center gap-2 ${
                  passwordRules.upperLower ? 'text-[#42D7B0]' : 'text-[#AAB8C0]'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>Uppercase and lowercase letters</span>
              </p>
              <p
                className={`flex items-center gap-2 ${
                  passwordRules.number ? 'text-[#42D7B0]' : 'text-[#AAB8C0]'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>At least one numeric digit</span>
              </p>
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
              className="w-full py-3.5 px-4 rounded-xl bg-[#F5BD83] hover:bg-[#F2A65A] text-[#100A08] text-xs font-bold shadow-lg disabled:opacity-60 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Updating Password...</span>
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>Update Password</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/10">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs text-[#AAB8C0] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
