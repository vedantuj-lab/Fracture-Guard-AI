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
import { BackendConfigBanner } from '../../components/auth/BackendConfigBanner';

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
    <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-[#071421]">
      <div className="max-w-lg mx-auto space-y-6">
        <div className="space-y-2 text-center">
          <p className="text-xs font-mono tracking-wider text-[#00C8E8]">
            Credential Update
          </p>
          <h1 className="text-3xl font-bold text-[#F4F7FA]">
            Reset Your Password
          </h1>
          <p className="text-sm text-[#9BAAB7]">
            Choose a strong new password to restore access to your FractureGuard AI account.
          </p>
        </div>

        <BackendConfigBanner />

        <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-6 sm:p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="reset-token"
                className="block text-xs font-medium text-[#F4F7FA] mb-1.5"
              >
                Reset Token
              </label>
              <input
                id="reset-token"
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste reset token from email link"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm font-mono text-[#F4F7FA] placeholder:text-[#9BAAB7]/50 focus:border-[#00C8E8] focus:outline-none"
              />
              {fieldErrors.token && (
                <p className="mt-1.5 text-xs text-[#FF5C67]" role="alert">
                  {fieldErrors.token}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reset-new-password"
                className="block text-xs font-medium text-[#F4F7FA] mb-1.5"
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
                  className="w-full pl-3.5 pr-11 py-2.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm text-[#F4F7FA] placeholder:text-[#9BAAB7]/50 focus:border-[#00C8E8] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#9BAAB7] hover:text-[#F4F7FA] cursor-pointer"
                >
                  {showNewPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {fieldErrors.newPassword && (
                <p className="mt-1.5 text-xs text-[#FF5C67]" role="alert">
                  {fieldErrors.newPassword}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reset-confirm-password"
                className="block text-xs font-medium text-[#F4F7FA] mb-1.5"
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
                  className="w-full pl-3.5 pr-11 py-2.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm text-[#F4F7FA] placeholder:text-[#9BAAB7]/50 focus:border-[#00C8E8] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#9BAAB7] hover:text-[#F4F7FA] cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <p className="mt-1.5 text-xs text-[#FF5C67]" role="alert">
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>

            <div className="bg-[#071421] border border-[#F4F7FA]/10 rounded-lg p-3.5 space-y-1.5 text-xs">
              <p
                className={`flex items-center gap-2 ${
                  passwordRules.length ? 'text-[#19B9A5]' : 'text-[#9BAAB7]'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>At least 10 characters</span>
              </p>
              <p
                className={`flex items-center gap-2 ${
                  passwordRules.upperLower ? 'text-[#19B9A5]' : 'text-[#9BAAB7]'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>Uppercase and lowercase letters</span>
              </p>
              <p
                className={`flex items-center gap-2 ${
                  passwordRules.number ? 'text-[#19B9A5]' : 'text-[#9BAAB7]'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>At least one numeric digit</span>
              </p>
            </div>

            {formError && (
              <div
                role="alert"
                className="bg-[#FF5C67]/10 border border-[#FF5C67]/40 rounded-lg p-3.5 flex items-start gap-2.5 text-xs text-[#F4F7FA]"
              >
                <AlertCircle className="w-4 h-4 text-[#FF5C67] shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] disabled:opacity-60 disabled:cursor-not-allowed text-[#071421] text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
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

          <div className="mt-6 pt-5 border-t border-[#F4F7FA]/10">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs text-[#9BAAB7] hover:text-[#F4F7FA] transition-colors"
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
