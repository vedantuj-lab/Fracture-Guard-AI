import { ReactNode, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { IntroLoader } from '../common/IntroLoader';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const isAuthDashboardRoute =
    pathname.startsWith('/professional') ||
    pathname.startsWith('/researcher') ||
    pathname.startsWith('/admin');

  const isAuthPageRoute =
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === '/forgot-password' ||
    pathname === '/reset-password' ||
    pathname === '/verify-email';

  // 1. Authenticated Application Shell Layout (No public navbar, no public footer)
  if (isAuthDashboardRoute) {
    return (
      <div className="min-h-screen flex flex-col font-sans selection:bg-[#42B883]/30">
        <IntroLoader />
        <main id="main-content" className="flex-1 w-full flex flex-col">
          {children}
        </main>
      </div>
    );
  }

  // 2. Authentication Gateway Layout (Clean auth container, single branding header, no public navbar, no public footer)
  if (isAuthPageRoute) {
    return (
      <div className="min-h-screen flex flex-col bg-[#100A08] text-[#F4F5F3] font-sans selection:bg-[#7DD3FC]/30">
        <IntroLoader />
        <main id="main-content" className="flex-1 w-full flex flex-col">
          {children}
        </main>
      </div>
    );
  }

  // 3. Public Website Layout (Public navbar, marketing content, public footer)
  return (
    <div className="min-h-screen flex flex-col bg-[#100A08] text-[#F4F5F3] font-sans selection:bg-[#F5BD83]/30">
      <IntroLoader />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#F5BD83] focus:text-[#100A08] focus:font-semibold"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <Footer />
    </div>
  );
}
