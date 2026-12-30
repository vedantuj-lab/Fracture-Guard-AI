import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { TEAM_INFO } from '../data/platformData';

export function MedicalDisclaimerPage() {
  return (
    <div className="bg-[#071421]">
      <section className="py-16 sm:py-20 bg-[#091928] border-b border-[#F4F7FA]/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#F3B64C]">
            <AlertTriangle className="w-4 h-4" />
            <span>Clinical &amp; Regulatory Notice</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#F4F7FA]">
            Medical Disclaimer
          </h1>
          <p className="text-sm text-[#9BAAB7]">
            Important safety information regarding FractureGuard AI · Team {TEAM_INFO.teamName}
          </p>
        </div>
      </section>

      <section className="py-14 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 text-sm sm:text-base text-[#9BAAB7] leading-relaxed">
          <div className="bg-[#102334] border border-[#F3B64C]/35 rounded-xl p-6 space-y-2">
            <h2 className="text-lg font-semibold text-[#F4F7FA]">
              Not for Clinical Diagnosis or Patient Care
            </h2>
            <p className="text-sm text-[#F4F7FA]/90">
              FractureGuard AI is an AI-powered medical imaging research platform and frontend interface foundation. It is NOT a cleared or approved medical device and must not be used to diagnose, treat, cure, prevent, or rule out bone fractures or any medical condition.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-[#F4F7FA]">
              1. Illustrative Radiographic Visualizations
            </h2>
            <p>
              All X-ray visuals, anatomical landmark overlays, bounding boxes, and uncertainty contours presented on this website are static or interactive conceptual demonstrations designed to illustrate human-centered medical interface architecture. They do not represent live clinical inference or validated diagnostic findings.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-[#F4F7FA]">
              2. No Substitute for Qualified Medical Professionals
            </h2>
            <p>
              Radiographic interpretation requires comprehensive clinical correlation by a licensed radiologist, orthopedic specialist, or qualified physician. Always seek the advice of a qualified healthcare provider regarding any injury, pain, or medical imaging result.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-[#F4F7FA]">
              3. Emergency Guidance
            </h2>
            <p>
              If you suspect a bone fracture, acute trauma, or medical emergency, contact local emergency medical services or visit the nearest urgent care or hospital emergency department immediately.
            </p>
          </div>

          <div className="pt-6 border-t border-[#F4F7FA]/10 flex flex-wrap items-center justify-between gap-4 text-sm">
            <Link
              to="/research"
              className="text-[#00C8E8] hover:underline font-medium"
            >
              Explore Research Methodology
            </Link>
            <Link
              to="/privacy"
              className="text-[#9BAAB7] hover:text-[#F4F7FA] transition-colors"
            >
              View Privacy Policy
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
