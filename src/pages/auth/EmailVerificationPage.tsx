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
import { BackendConfigBanner } from '../../components/auth/BackendConfigBanner';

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
    <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-[#071421]">
      <div className="max-w-lg mx-auto space-y-6">
        <div className="space-y-2 text-center">
          <p className="text-xs font-mono tracking-wider text-[#00C8E8]">
            Identity Confirmation
          </p>
          <h1 className="text-3xl font-bold text-[#F4F7FA]">
            Verify Your Email Address
          </h1>
          <p className="text-sm text-[#9BAAB7]">
            Confirm your institutional email before accessing clinical or research workspaces.
          </p>
        </div>

        <BackendConfigBanner />

        <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-6 sm:p-8 shadow-2xl space-y-6">
          {verifyStatus === 'verifying' && (
            <div className="py-6 flex flex-col items-center gap-3 text-center">
              <Loader2 className="w-7 h-7 text-[#00C8E8] animate-spin" />
              <p className="text-sm text-[#F4F7FA]">
                Verifying your email token with the backend...
              </p>
            </div>
          )}

          {verifyStatus === 'verified' && (
            <div className="space-y-4">
              <div className="w-11 h-11 rounded-lg bg-[#19B9A5]/15 border border-[#19B9A5]/35 flex items-center justify-center text-[#19B9A5]">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-semibold text-[#F4F7FA]">
                Email Address Verified
              </h2>
              <p className="text-sm text-[#9BAAB7] leading-relaxed">
                {statusMessage}
              </p>
              <Link
                to="/login?verified=success"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] text-[#071421] text-sm font-semibold transition-colors"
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
                    className="block text-xs font-medium text-[#F4F7FA] mb-1.5"
                  >
                    Verification Token
                  </label>
                  <input
                    id="verify-token"
                    type="text"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Paste verification token from your email"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm font-mono text-[#F4F7FA] placeholder:text-[#9BAAB7]/50 focus:border-[#00C8E8] focus:outline-none"
                  />
                </div>

                {verifyStatus === 'error' && statusMessage && (
                  <div
                    role="alert"
                    className="bg-[#FF5C67]/10 border border-[#FF5C67]/40 rounded-lg p-3.5 flex items-start gap-2.5 text-xs text-[#F4F7FA]"
                  >
                    <AlertCircle className="w-4 h-4 text-[#FF5C67] shrink-0 mt-0.5" />
                    <span>{statusMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] text-[#071421] text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MailCheck className="w-4 h-4" />
                  <span>Verify Token</span>
                </button>
              </form>

              <div className="pt-5 border-t border-[#F4F7FA]/10">
                <form onSubmit={handleResend} className="space-y-3" noValidate>
                  <label
                    htmlFor="resend-email"
                    className="block text-xs font-medium text-[#9BAAB7]"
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
                      className="flex-1 px-3.5 py-2 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm text-[#F4F7FA] placeholder:text-[#9BAAB7]/50 focus:border-[#00C8E8] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={resendLoading}
                      className="px-4 py-2 rounded-lg border border-[#F4F7FA]/15 hover:bg-[#071421] text-xs font-semibold text-[#F4F7FA] inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60"
                    >
                      {resendLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5" />
                      )}
                      <span>Resend Link</span>
                    </button>
                  </div>
                  {resendError && (
                    <p className="text-xs text-[#FF5C67]" role="alert">
                      {resendError}
                    </p>
                  )}
                  {resendMessage && (
                    <p className="text-xs text-[#19B9A5]" role="status">
                      {resendMessage}
                    </p>
                  )}
                </form>
              </div>
            </>
          )}

          <div className="pt-4 border-t border-[#F4F7FA]/10">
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
