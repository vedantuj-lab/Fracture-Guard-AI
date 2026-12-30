import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Users, BrainCircuit, Microscope, Info, Sparkles } from 'lucide-react';
import { TEAM_INFO } from '../data/platformData';
import { SectionHeader } from '../components/common/SectionHeader';

export function AboutPage() {
  return (
    <div className="about-section min-h-screen py-16 sm:py-24 font-sans text-[#FFF0E8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">

        {/* Header */}
        <SectionHeader
          indexLabel={`About Team ${TEAM_INFO.teamName}`}
          title={TEAM_INFO.projectTitle}
          description={`${TEAM_INFO.tagline} FractureGuard AI is built to explore how uncertainty estimation, calibration, and explainable localization make orthopedic imaging AI safer and more transparent.`}
          badgeClass="text-[#FF647C]"
          titleClass="text-[#FFF0E8]"
          descClass="text-[#FFB89B]/80"
        />

        {/* Large Editorial Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-mono font-bold text-[#FF647C] uppercase tracking-widest">
              Project Philosophy
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#FFF0E8] leading-tight">
              Bridging Computer Vision and Clinical Humility
            </h2>
            <p className="text-base text-[#FFB89B]/90 leading-relaxed font-normal">
              Conventional automated imaging tools often behave as opaque scoring engines—providing confident outputs without disclosing when an X-ray exhibits severe noise, overlapping anatomy, or unfamiliar characteristics.
            </p>
            <p className="text-base text-[#FFB89B]/90 leading-relaxed font-normal">
              FractureGuard AI investigates a safety-first alternative where anatomical verification, spatial localisation, explainable attribution, confidence calibration, and out-of-distribution detection operate together as first-class architectural components.
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="bg-[#280e19]/95 border border-[#FF647C]/40 rounded-3xl p-7 space-y-3 shadow-2xl">
              <ShieldCheck className="w-6 h-6 text-[#FF647C]" />
              <h3 className="text-xl font-bold text-[#FFF0E8]">
                Reliability by Design
              </h3>
              <p className="text-xs text-[#FFB89B]/80 leading-relaxed">
                Every interface decision reinforces calibrated interpretation—making uncertainty and domain boundaries visible rather than hiding them behind single percentages.
              </p>
            </div>

            <div className="bg-[#280e19]/95 border border-[#FF647C]/40 rounded-3xl p-7 space-y-3 shadow-2xl">
              <Users className="w-6 h-6 text-[#FFB89B]" />
              <h3 className="text-xl font-bold text-[#FFF0E8]">
                Clinician-Centered
              </h3>
              <p className="text-xs text-[#FFB89B]/80 leading-relaxed">
                Crafted with dark radiology-room ergonomics, restrained visual accents, and zero misleading telemetry clutter so human experts remain in control.
              </p>
            </div>
          </div>
        </div>

        {/* 3 Core Editorial Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="p-8 rounded-3xl bg-[#280e19]/95 border border-[#FF647C]/40 space-y-5 shadow-2xl">
            <div className="p-3.5 rounded-2xl bg-[#FF647C]/20 text-[#FF647C] w-fit">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-[#FFF0E8]">Platform Purpose</h3>
            <p className="text-sm text-[#FFB89B]/90 leading-relaxed font-normal">
              Surface model knowledge limits, epistemic uncertainty bounds, and spatial ROI coordinates rather than presenting uncalibrated binary outputs.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-[#280e19]/95 border border-[#FF647C]/40 space-y-5 shadow-2xl">
            <div className="p-3.5 rounded-2xl bg-[#FFB89B]/20 text-[#FFB89B] w-fit">
              <Microscope className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-[#FFF0E8]">Open Research</h3>
            <p className="text-sm text-[#FFB89B]/90 leading-relaxed font-normal">
              Created by Team {TEAM_INFO.teamName} ({TEAM_INFO.teamLeader.name} and {TEAM_INFO.teamMember.name}) to explore explainable vision architectures for musculoskeletal radiography.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-[#280e19]/95 border border-[#FF647C]/40 space-y-5 shadow-2xl">
            <div className="p-3.5 rounded-2xl bg-[#FF647C]/20 text-[#FF647C] w-fit">
              <Info className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-[#FFF0E8]">Human-in-the-Loop</h3>
            <p className="text-sm text-[#FFB89B]/90 leading-relaxed font-normal">
              FractureGuard AI operates strictly as an educational and research prototype. All diagnostic hypotheses require verification by qualified radiologists.
            </p>
          </div>
        </div>

        {/* Editorial Banner */}
        <div className="p-10 sm:p-14 rounded-3xl bg-gradient-to-r from-[#FF647C]/20 to-[#FFB89B]/20 border border-[#FF647C]/40 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#351522] border border-[#FF647C]/40 text-xs font-mono text-[#FFB89B]">
            <Sparkles className="w-3.5 h-3.5 text-[#FF647C]" />
            <span>RESEARCH &amp; CLINICAL DECISION SUPPORT</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#FFF0E8] max-w-2xl mx-auto">
            Ready to Explore Reliability-Driven Medical Vision?
          </h2>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/technology"
              className="px-8 py-4 rounded-xl bg-[#FFF0E8] text-[#351522] text-sm font-bold tracking-wide shadow-lg hover:brightness-105 transition-all transform hover:-translate-y-0.5"
            >
              Explore Technology Stack
            </Link>
            <Link
              to="/contact"
              className="px-8 py-4 rounded-xl bg-[#280e19] border border-[#FF647C]/30 hover:border-[#FF647C] text-[#FFF0E8] text-sm font-semibold transition-all transform hover:-translate-y-0.5"
            >
              Contact Team {TEAM_INFO.teamName}
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
