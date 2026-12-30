import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { authService, AuthServiceError } from '../../services/authService';
import { BackendConfigBanner } from '../../components/auth/BackendConfigBanner';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFieldError('');
    setFormError('');

    if (!EMAIL_PATTERN.test(email.trim())) {
      setFieldError('Enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await authService.requestPasswordReset(email);
      setConfirmationMessage(result.message);
    } catch (err) {
      if (err instanceof AuthServiceError) {
        setFormError(err.message);
      } else {
        setFormError('Unable to request password reset.');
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
            Account Recovery
          </p>
          <h1 className="text-3xl font-bold text-[#F4F7FA]">
            Forgot Your Password?
          </h1>
          <p className="text-sm text-[#9BAAB7]">
            Enter your registered email address and our FastAPI service will send a time-limited reset link.
          </p>
        </div>

        <BackendConfigBanner />

        <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-6 sm:p-8 shadow-2xl">
          {!confirmationMessage ? (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <label
                  htmlFor="forgot-email"
                  className="block text-xs font-medium text-[#F4F7FA] mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@institution.org"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm text-[#F4F7FA] placeholder:text-[#9BAAB7]/50 focus:border-[#00C8E8] focus:outline-none"
                />
                {fieldError && (
                  <p className="mt-1.5 text-xs text-[#FF5C67]" role="alert">
                    {fieldError}
                  </p>
                )}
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
                    <span>Sending Reset Link...</span>
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4" />
                    <span>Send Reset Instructions</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="w-11 h-11 rounded-lg bg-[#19B9A5]/15 border border-[#19B9A5]/35 flex items-center justify-center text-[#19B9A5]">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-semibold text-[#F4F7FA]">
                Check Your Inbox
              </h2>
              <p className="text-sm text-[#9BAAB7] leading-relaxed">
                {confirmationMessage}
              </p>
              <Link
                to="/reset-password"
                className="inline-block text-xs font-semibold text-[#00C8E8] hover:underline"
              >
                Have a reset token? Enter it here
              </Link>
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-[#F4F7FA]/10 flex items-center justify-between text-xs">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-[#9BAAB7] hover:text-[#F4F7FA] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </Link>
            <Link
              to="/reset-password"
              className="text-[#00C8E8] hover:text-[#19B9A5] font-medium"
            >
              Reset with token
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
