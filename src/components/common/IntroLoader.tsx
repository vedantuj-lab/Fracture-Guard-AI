import { useEffect, useRef, useState } from 'react';

const INTRO_SESSION_KEY = 'fg_intro_played';

function shouldSkipIntro(): boolean {
  if (typeof window === 'undefined') return true;
  if (
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return true;
  }
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function IntroLoader() {
  const skipOnMountRef = useRef<boolean>(shouldSkipIntro());
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'done'>(() =>
    skipOnMountRef.current ? 'done' : 'visible'
  );

  useEffect(() => {
    if (skipOnMountRef.current) return;

    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage access limitations
    }

    const exitTimer = window.setTimeout(() => {
      setPhase('exiting');
    }, 1050);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
    }, 1650);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === 'done') {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 bg-[#0d0704] flex items-center justify-center pointer-events-none transition-all duration-600 ease-[cubic-bezier(0.65,0,0.35,1)] ${
        phase === 'exiting'
          ? '[clip-path:inset(100%_0_0_0)] opacity-0'
          : '[clip-path:inset(0_0_0_0)] opacity-100'
      }`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(241,185,138,0.12),transparent_60%)]" />
      <div className="relative flex flex-col items-center gap-6 px-6 text-center">
        {/* MotionSites Spec Spinning Logo Loader */}
        <div className="relative w-14 h-14 flex items-center justify-center">
          <svg
            viewBox="0 0 34 34"
            fill="none"
            className="w-full h-full animate-[spin_1.2s_linear_infinite]"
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
        </div>

        <div className="space-y-2">
          <span className="block font-[family-name:var(--font-display)] text-lg font-medium tracking-wide text-[#fbeee3]">
            FractureGuard AI
          </span>
          <p className="text-[11px] font-mono tracking-widest text-[#f1b98a] uppercase">
            Medical Imaging Reliability
          </p>
        </div>
      </div>
    </div>
  );
}
