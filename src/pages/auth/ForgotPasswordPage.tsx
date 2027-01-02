import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { authService, AuthServiceError } from '../../services/authService';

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
    <section className="min-h-[calc(100vh-5rem)] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-[#100A08] text-[#F4F5F3]">
      <div className="max-w-lg mx-auto w-full space-y-6">
        <div className="space-y-2 text-center">
          <p className="text-xs font-mono tracking-wider text-[#F5BD83] uppercase font-bold">
            Account Recovery
          </p>
          <h1 className="text-3xl font-extrabold text-white">
            Recover Your Account
          </h1>
          <p className="text-sm text-[#AAB8C0]">
            Enter your registered email address and our FastAPI service will send password recovery instructions.
          </p>
        </div>

        <div className="bg-[#142635] border border-white/10 rounded-3xl p-7 sm:p-9 shadow-2xl backdrop-blur-xl">
          {!confirmationMessage ? (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <label
                  htmlFor="forgot-email"
                  className="block text-xs font-semibold text-[#F4F5F3] mb-1.5"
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
                  className="w-full px-4 py-3 rounded-xl bg-[#0B1C28] border border-white/10 text-xs sm:text-sm text-white placeholder:text-[#71838C] focus:border-[#F5BD83] focus:outline-none transition-colors"
                />
                {fieldError && (
                  <p className="mt-1.5 text-xs text-[#F17886]" role="alert">
                    {fieldError}
                  </p>
                )}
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
                    <span>Sending Reset Link...</span>
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4" />
                    <span>Send Recovery Instructions</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#42D7B0]/20 border border-[#42D7B0]/40 flex items-center justify-center text-[#42D7B0]">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-white">
                Check Your Inbox
              </h2>
              <p className="text-xs text-[#AAB8C0] leading-relaxed">
                {confirmationMessage}
              </p>
              <Link
                to="/reset-password"
                className="inline-block text-xs font-bold text-[#F5BD83] hover:underline"
              >
                Have a reset token? Enter it here →
              </Link>
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between text-xs">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-[#AAB8C0] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </Link>
            <Link
              to="/reset-password"
              className="text-[#F5BD83] hover:underline font-semibold"
            >
              Reset with token
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
