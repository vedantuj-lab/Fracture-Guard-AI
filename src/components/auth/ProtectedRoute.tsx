import { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLE_DASHBOARD_ROUTES, ROLE_LABELS, UserRole } from '../../types/auth';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: ReactNode;
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { status, user, logout } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="w-7 h-7 text-[#00C8E8] animate-spin" />
        <p className="text-sm text-[#9BAAB7]">Verifying session state...</p>
      </div>
    );
  }

  if (status === 'expired') {
    return (
      <Navigate
        to="/login?reason=session_expired"
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  if (status !== 'authenticated' || !user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  if (!allowedRoles.includes(user.role)) {
    const homeDashboard = ROLE_DASHBOARD_ROUTES[user.role];
    return (
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#071421]">
        <div className="max-w-xl mx-auto bg-[#102334] border border-[#FF5C67]/40 rounded-xl p-8 space-y-5">
          <div className="flex items-center gap-3 text-[#FF5C67]">
            <ShieldAlert className="w-6 h-6 shrink-0" />
            <span className="text-xs font-mono tracking-wider">
              403 · Role Access Restricted
            </span>
          </div>
          <h1 className="text-2xl font-semibold text-[#F4F7FA]">
            Authorized Role Required
          </h1>
          <p className="text-sm text-[#9BAAB7] leading-relaxed">
            Your active session is signed in as{' '}
            <span className="text-[#F4F7FA] font-medium">
              {ROLE_LABELS[user.role]}
            </span>
            . This workspace route is strictly restricted and cannot be accessed by your current role.
          </p>
          <p className="text-xs text-[#9BAAB7] leading-relaxed">
            Note: Client-side route guards work alongside FastAPI server-side authorization checks, which independently enforce role permissions on every API request.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              to={homeDashboard}
              className="px-5 py-2.5 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] text-[#071421] text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Return to My Dashboard
            </Link>
            <button
              type="button"
              onClick={() => void logout('manual')}
              className="px-5 py-2.5 rounded-lg border border-[#F4F7FA]/15 hover:bg-[#071421] text-[#F4F7FA] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </section>
    );
  }

  return <>{children}</>;
}

export function GuestOnlyRoute({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();

  if (status === 'authenticated' && user) {
    return <Navigate to={ROLE_DASHBOARD_ROUTES[user.role]} replace />;
  }

  return <>{children}</>;
}
