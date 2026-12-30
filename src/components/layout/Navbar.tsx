import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLE_DASHBOARD_ROUTES } from '../../types/auth';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/technology', label: 'Technology' },
  { to: '/research', label: 'Research' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/about', label: 'About' },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { status, user, logout } = useAuth();
  const navigate = useNavigate();

  const isAuthenticated = status === 'authenticated' && Boolean(user);
  const dashboardPath = user ? ROLE_DASHBOARD_ROUTES[user.role] : '/login';

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSignOut = async () => {
    setMobileMenuOpen(false);
    await logout('manual');
    navigate('/login', { replace: true });
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-[#150a05]/92 backdrop-blur-2xl border-b border-[#fbeee3]/15 shadow-[0_12px_40px_rgba(0,0,0,0.65)]'
          : 'bg-[#150a05]/60 backdrop-blur-md border-b border-[#fbeee3]/10'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
        {/* Brand Logo & Wordmark */}
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-3 text-[#fbeee3] whitespace-nowrap shrink-0 group focus:outline-none"
        >
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-[#221008] to-[#150a05] border border-[#f1b98a]/40 shadow-[0_0_18px_rgba(241,185,138,0.2)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-hover:border-[#f1b98a]">
            <svg
              width="24"
              height="24"
              viewBox="0 0 34 34"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="shrink-0"
            >
              <circle cx="17" cy="17" r="15.5" stroke="#fbeee3" strokeWidth="2.2" />
              <path
                d="M3 17c4.7-6 9.3-6 14 0s9.3 6 14 0"
                stroke="#fbeee3"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="17" cy="9" r="2.6" fill="#f1b98a" />
            </svg>
            <div className="absolute inset-0 rounded-xl bg-[#f1b98a]/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>

          <div className="flex flex-col">
            <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-[#fbeee3] group-hover:text-white transition-colors">
              FractureGuard <span className="text-[#f1b98a]">AI</span>
            </span>
            <span className="text-[10px] font-mono tracking-widest text-[#fbeee3]/60 uppercase -mt-0.5">
              Medical Intelligence
            </span>
          </div>
        </Link>

        {/* Desktop Primary Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-1 bg-[#221008]/60 p-1.5 rounded-full border border-[#fbeee3]/12 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `relative px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 whitespace-nowrap ${
                  isActive
                    ? 'bg-[#f1b98a] text-[#150a05] shadow-[0_0_16px_rgba(241,185,138,0.35)]'
                    : 'text-[#fbeee3]/70 hover:text-[#fbeee3] hover:bg-[#fbeee3]/8'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions (Sign In / Get Started / Dashboard) */}
        <div className="flex items-center gap-3 shrink-0">
          {isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="hidden sm:inline-flex items-center text-xs font-semibold tracking-wide text-[#fbeee3]/70 hover:text-[#fbeee3] px-3 py-2 rounded-lg hover:bg-[#221008] transition-all cursor-pointer"
              >
                Sign Out
              </button>
              <Link
                to={dashboardPath}
                className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#f1b98a] hover:brightness-110 text-[#150a05] text-xs font-bold tracking-wide shadow-[0_0_20px_rgba(241,185,138,0.25)] transition-all transform hover:-translate-y-0.5"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center px-4 py-2 rounded-lg text-xs font-semibold tracking-wide text-[#fbeee3] hover:text-white bg-[#221008]/80 hover:bg-[#2e170c] border border-[#fbeee3]/15 hover:border-[#f1b98a]/40 transition-all cursor-pointer"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-[#f6ece2] hover:bg-white text-[#1d110a] text-xs font-bold tracking-wide shadow-lg transition-all transform hover:-translate-y-0.5"
              >
                <span>Get Started</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden p-2 rounded-xl text-[#fbeee3] bg-[#221008] border border-[#fbeee3]/12 hover:border-[#f1b98a]/40 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#150a05]/98 backdrop-blur-2xl border-b border-[#fbeee3]/12 px-5 py-6 space-y-5 animate-in slide-in-from-top-2 duration-200">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all ${
                    isActive
                      ? 'bg-[#221008] text-[#f1b98a] border border-[#f1b98a]/30'
                      : 'text-[#fbeee3]/70 hover:text-[#fbeee3] hover:bg-[#221008]/50'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="pt-4 border-t border-[#fbeee3]/10 flex flex-col gap-3">
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="w-full py-3 px-4 rounded-xl border border-[#fbeee3]/15 text-sm font-semibold text-[#fbeee3] hover:bg-[#221008] transition-colors cursor-pointer"
                >
                  Sign Out
                </button>
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 px-4 rounded-xl bg-[#f1b98a] text-[#150a05] text-sm font-bold text-center shadow-lg transition-colors"
                >
                  Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 px-4 rounded-xl border border-[#fbeee3]/15 text-sm font-semibold text-[#fbeee3] hover:bg-[#221008] text-center transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 px-4 rounded-xl bg-[#f6ece2] text-[#1d110a] text-sm font-bold text-center shadow-lg transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
