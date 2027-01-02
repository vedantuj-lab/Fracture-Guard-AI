import { FormEvent, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MailCheck,
  RefreshCw,
} from 'lucide-react';
import { authService, AuthServiceError } from '../../services/authService';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function EmailVerificationPage() {
  const [searchParams] = useSearchParams();
  const queryToken = searchParams.get('token') ?? '';
  const queryEmail = searchParams.get('email') ?? '';

  const [token, setToken] = useState(queryToken);
  const [resendEmail, setResendEmail] = useState(queryEmail);
  const [verifyStatus, setVerifyStatus] = useState<
    'idle' | 'verifying' | 'verified' | 'error'
  >('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState('');
  const [resendError, setResendError] = useState('');

  // Auto-verify if a token arrives via email link query string
  useEffect(() => {
    if (!queryToken) return;
    let active = true;

    const runVerification = async () => {
      setVerifyStatus('verifying');
      try {
        const res = await authService.verifyEmail({ token: queryToken });
        if (active) {
          setVerifyStatus('verified');
          setStatusMessage(res.message);
        }
      } catch (err) {
        if (active) {
          setVerifyStatus('error');
          setStatusMessage(
            err instanceof AuthServiceError
              ? err.message
              : 'Verification token could not be validated.'
          );
        }
      }
    };

    void runVerification();
    return () => {
      active = false;
    };
  }, [queryToken]);

  const handleManualVerify = async (e: FormEvent) => {
    e.preventDefault();
    if (token.trim().length < 6) {
      setVerifyStatus('error');
      setStatusMessage('Enter a valid verification token.');
      return;
    }

    setVerifyStatus('verifying');
    try {
      const res = await authService.verifyEmail({ token });
      setVerifyStatus('verified');
      setStatusMessage(res.message);
    } catch (err) {
      setVerifyStatus('error');
      setStatusMessage(
        err instanceof AuthServiceError
          ? err.message
          : 'Verification failed.'
      );
    }
  };

  const handleResend = async (e: FormEvent) => {
    e.preventDefault();
    setResendMessage('');
    setResendError('');

    if (!EMAIL_PATTERN.test(resendEmail.trim())) {
      setResendError('Enter a valid email address to resend verification.');
      return;
    }

    setResendLoading(true);
    try {
      const res = await authService.resendVerification(resendEmail);
      setResendMessage(res.message);
    } catch (err) {
      setResendError(
        err instanceof AuthServiceError
          ? err.message
          : 'Unable to resend verification email.'
      );
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <section className="min-h-[calc(100vh-5rem)] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-[#100A08] text-[#F4F5F3]">
      <div className="max-w-lg mx-auto w-full space-y-6">
        <div className="space-y-2 text-center">
          <p className="text-xs font-mono tracking-wider text-[#F5BD83] uppercase font-bold">
            Identity Confirmation
          </p>
          <h1 className="text-3xl font-extrabold text-white">
            Verify Your Email Address
          </h1>
          <p className="text-sm text-[#AAB8C0]">
            Confirm your institutional email before accessing clinical or research workspaces.
          </p>
        </div>

        <div className="bg-[#142635] border border-white/10 rounded-3xl p-7 sm:p-9 shadow-2xl space-y-6 backdrop-blur-xl">
          {verifyStatus === 'verifying' && (
            <div className="py-6 flex flex-col items-center gap-3 text-center">
              <Loader2 className="w-8 h-8 text-[#F5BD83] animate-spin" />
              <p className="text-sm font-semibold text-white">
                Verifying your token with the backend...
              </p>
            </div>
          )}

          {verifyStatus === 'verified' && (
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#42D7B0]/20 border border-[#42D7B0]/40 flex items-center justify-center text-[#42D7B0]">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-white">
                Email Address Verified
              </h2>
              <p className="text-xs text-[#AAB8C0] leading-relaxed">
                {statusMessage}
              </p>
              <Link
                to="/login?verified=success"
                className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#F5BD83] text-[#100A08] text-xs font-bold transition-colors"
              >
                Continue to Sign In
              </Link>
            </div>
          )}

          {verifyStatus !== 'verified' && verifyStatus !== 'verifying' && (
            <>
              <form onSubmit={handleManualVerify} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="verify-token"
                    className="block text-xs font-semibold text-[#F4F5F3] mb-1.5"
                  >
                    Verification Token
                  </label>
                  <input
                    id="verify-token"
                    type="text"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Paste verification token from your email"
                    className="w-full px-4 py-3 rounded-xl bg-[#0B1C28] border border-white/10 text-xs sm:text-sm font-mono text-white placeholder:text-[#71838C] focus:border-[#F5BD83] focus:outline-none transition-colors"
                  />
                </div>

                {verifyStatus === 'error' && statusMessage && (
                  <div
                    role="alert"
                    className="bg-[#F17886]/10 border border-[#F17886]/40 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-white"
                  >
                    <AlertCircle className="w-4 h-4 text-[#F17886] shrink-0 mt-0.5" />
                    <span>{statusMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 px-4 rounded-xl bg-[#F5BD83] hover:bg-[#F2A65A] text-[#100A08] text-xs font-bold shadow-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MailCheck className="w-4 h-4" />
                  <span>Verify Token</span>
                </button>
              </form>

              <div className="pt-5 border-t border-white/10">
                <form onSubmit={handleResend} className="space-y-3" noValidate>
                  <label
                    htmlFor="resend-email"
                    className="block text-xs font-semibold text-[#AAB8C0]"
                  >
                    Need a new verification link?
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      id="resend-email"
                      type="email"
                      value={resendEmail}
                      onChange={(e) => setResendEmail(e.target.value)}
                      placeholder="name@institution.org"
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0B1C28] border border-white/10 text-xs text-white placeholder:text-[#71838C] focus:border-[#F5BD83] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={resendLoading}
                      className="px-4 py-2.5 rounded-xl border border-white/15 hover:bg-[#0B1C28] text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60"
                    >
                      {resendLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5 text-[#F5BD83]" />
                      )}
                      <span>Resend Link</span>
                    </button>
                  </div>
                  {resendError && (
                    <p className="text-xs text-[#F17886]" role="alert">
                      {resendError}
                    </p>
                  )}
                  {resendMessage && (
                    <p className="text-xs text-[#42D7B0]" role="status">
                      {resendMessage}
                    </p>
                  )}
                </form>
              </div>
            </>
          )}

          <div className="pt-4 border-t border-white/10">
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
