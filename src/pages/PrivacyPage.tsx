import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { TEAM_INFO } from '../data/platformData';

export function PrivacyPage() {
  return (
    <div className="bg-[#071421]">
      <section className="py-16 sm:py-20 bg-[#091928] border-b border-[#F4F7FA]/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#00C8E8]">
            <Lock className="w-4 h-4" />
            <span>Governance &amp; Data Handling</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#F4F7FA]">
            Privacy Policy
          </h1>
          <p className="text-sm text-[#9BAAB7]">
            Applies to the FractureGuard AI Public Website &amp; Frontend Foundation · Team {TEAM_INFO.teamName}
          </p>
        </div>
      </section>

      <section className="py-14 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 text-sm sm:text-base text-[#9BAAB7] leading-relaxed">
          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-[#F4F7FA]">
              1. Scope of This Public Website
            </h2>
            <p>
              This public web application serves as the frontend foundation, design system, and informational showcase for <span className="text-[#F4F7FA] font-medium">FractureGuard AI</span> ({TEAM_INFO.projectTitle}). In this stage, no live machine-learning inference server, patient database, or clinical DICOM storage backend is active.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-[#F4F7FA]">
              2. No Collection of Protected Health Information (PHI)
            </h2>
            <p>
              FractureGuard AI does not request, upload, store, or process patient radiographs, medical records, or personally identifiable health data through this public website. Any radiographs displayed inside interactive viewports are illustrative visual assets bundled solely to demonstrate interface design.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-[#F4F7FA]">
              3. Form Interactions &amp; Client-Side State
            </h2>
            <p>
              Inputs entered into the Sign In preview modal or Contact inquiry form are validated locally in your browser during your active session and are not transmitted to external analytics brokers or third-party advertising networks.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-[#F4F7FA]">
              4. Future Research &amp; Clinical Deployment Principles
            </h2>
            <p>
              When backend inference or institutional research portals are introduced in future phases, data handling will follow strict de-identification, encrypted transport, access control, and minimum-necessary retention standards aligned with applicable healthcare data protection frameworks.
            </p>
          </div>

          <div className="pt-6 border-t border-[#F4F7FA]/10 flex flex-wrap items-center justify-between gap-4 text-sm">
            <Link
              to="/medical-disclaimer"
              className="text-[#00C8E8] hover:underline font-medium"
            >
              Read Medical Disclaimer
            </Link>
            <Link
              to="/contact"
              className="text-[#9BAAB7] hover:text-[#F4F7FA] transition-colors"
            >
              Contact Team {TEAM_INFO.teamName}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
