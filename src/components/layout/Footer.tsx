import { Link } from 'react-router-dom';
import { TEAM_INFO } from '../../data/platformData';
import { ArrowUpRight, ShieldCheck, BrainCircuit } from 'lucide-react';

export function Footer() {
  return (
    <footer className="relative bg-[#150a05] border-t border-[#fbeee3]/12 text-[#fbeee3]/70 overflow-hidden">
      {/* Glow Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-64 bg-[radial-gradient(ellipse_60%_50%_at_50%_100%,rgba(241,185,138,0.08),transparent)]"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">
          {/* Column 1 & 2: Brand & Mission */}
          <div className="lg:col-span-2 space-y-5">
            <Link
              to="/"
              className="inline-flex items-center gap-3 text-[#fbeee3] font-[family-name:var(--font-display)] text-xl font-bold tracking-tight group"
            >
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#221008] border border-[#f1b98a]/40">
                <BrainCircuit className="w-4 h-4 text-[#f1b98a]" />
              </div>
              <span>
                FractureGuard <span className="text-[#f1b98a]">AI</span>
              </span>
            </Link>

            <p className="text-sm text-[#fbeee3]/90 font-medium">
              {TEAM_INFO.projectTitle}
            </p>

            <p className="text-sm text-[#fbeee3]/70 max-w-md leading-relaxed">
              {TEAM_INFO.tagline} An AI-powered medical imaging research platform designed to detect and localise suspected bone fractures while evaluating prediction reliability.
            </p>

            <div className="p-4 rounded-xl bg-[#221008]/60 border border-[#fbeee3]/10 max-w-md space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-mono text-[#f1b98a]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Research &amp; Innovation Initiative</span>
              </div>
              <p className="text-xs text-[#fbeee3]">
                Developed by <strong className="text-[#f1b98a]">{TEAM_INFO.teamName}</strong>
              </p>
              <p className="text-xs text-[#fbeee3]/60">
                {TEAM_INFO.teamLeader.name} (Lead Architect) · {TEAM_INFO.teamMember.name} (CV Lead)
              </p>
            </div>
          </div>

          {/* Column 3: Platform */}
          <div className="space-y-4">
            <h3 className="text-xs font-mono tracking-widest text-[#fbeee3] uppercase">
              Platform Architecture
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/" className="hover:text-[#f1b98a] transition-colors inline-flex items-center gap-1 group">
                  <span>Home Landing</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/technology"
                  className="hover:text-[#f1b98a] transition-colors inline-flex items-center gap-1 group"
                >
                  <span>Technology Stack</span>
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
              <li>
                <Link
                  to="/research"
                  className="hover:text-[#f1b98a] transition-colors inline-flex items-center gap-1 group"
                >
                  <span>Research Pillars</span>
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
              <li>
                <Link
                  to="/how-it-works"
                  className="hover:text-[#f1b98a] transition-colors inline-flex items-center gap-1 group"
                >
                  <span>Pipeline Workflow</span>
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Access Portals */}
          <div className="space-y-4">
            <h3 className="text-xs font-mono tracking-widest text-[#fbeee3] uppercase">
              Access Portals
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  to="/login"
                  className="hover:text-[#f1b98a] transition-colors inline-flex items-center gap-1 group"
                >
                  <span>Clinician Sign In</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="hover:text-[#f1b98a] transition-colors inline-flex items-center gap-1 group"
                >
                  <span>Register Researcher Account</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="hover:text-[#f1b98a] transition-colors inline-flex items-center gap-1 group"
                >
                  <span>About Team &amp; Mission</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-[#f1b98a] transition-colors inline-flex items-center gap-1 group"
                >
                  <span>Contact &amp; Collaboration</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Compliance & Ethics */}
          <div className="space-y-4">
            <h3 className="text-xs font-mono tracking-widest text-[#fbeee3] uppercase">
              Compliance &amp; Ethics
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  to="/privacy"
                  className="hover:text-[#f1b98a] transition-colors"
                >
                  Privacy &amp; Data Security
                </Link>
              </li>
              <li>
                <Link
                  to="/medical-disclaimer"
                  className="hover:text-[#f1b98a] transition-colors text-amber-400/90 hover:text-amber-300"
                >
                  Medical Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Sub-footer */}
        <div className="mt-14 pt-8 border-t border-[#fbeee3]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#fbeee3]/60">
          <p>
            &copy; {new Date().getFullYear()} FractureGuard AI · Team {TEAM_INFO.teamName}. All rights reserved.
          </p>
          <p className="font-mono text-[11px]">
            Notice: Research platform prototype for educational evaluation. Not FDA cleared for diagnostic usage.
          </p>
        </div>
      </div>
    </footer>
  );
}
