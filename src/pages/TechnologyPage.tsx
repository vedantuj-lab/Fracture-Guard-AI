import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Compass,
  Crosshair,
  Eye,
  Gauge,
  Layers,
  ShieldAlert,
  ChevronRight,
} from 'lucide-react';
import { CORE_TECHNOLOGIES } from '../data/platformData';
import { SectionHeader } from '../components/common/SectionHeader';
import { RadiographViewer } from '../components/imaging/RadiographViewer';

const ICON_MAP: Record<string, typeof Compass> = {
  'anatomical-recognition': Compass,
  'fracture-classification': Activity,
  'fracture-localisation': Crosshair,
  'explainable-ai': Eye,
  'confidence-calibration': Gauge,
  'uncertainty-estimation': Layers,
  'ood-detection': ShieldAlert,
};

export function TechnologyPage() {
  const [activeTechId, setActiveTechId] = useState<string>(CORE_TECHNOLOGIES[0].id);

  const activeTech =
    CORE_TECHNOLOGIES.find((t) => t.id === activeTechId) ?? CORE_TECHNOLOGIES[0];

  return (
    <div className="technology-section min-h-screen py-16 sm:py-24 font-sans text-[#F4F7FA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">

        {/* Page Header */}
        <SectionHeader
          indexLabel="01 · Medical AI Architecture"
          title="Musculoskeletal Computer Vision Engine"
          description="FractureGuard AI pairs high-resolution bone fracture detection with spatial ROI grounding, confidence calibration, and out-of-distribution boundary screening."
          badgeClass="text-[#00D5FF]"
          titleClass="text-[#F4F7FA]"
          descClass="text-[#9BAAB7]"
        />

        {/* Asymmetric Split Layout: Left Technology Modules + Right Interactive Radiograph Inspection */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left Module Selector */}
          <div className="lg:col-span-5 space-y-3">
            {CORE_TECHNOLOGIES.map((tech) => {
              const Icon = ICON_MAP[tech.id] ?? Activity;
              const isSelected = tech.id === activeTech.id;
              return (
                <button
                  key={tech.id}
                  type="button"
                  onClick={() => setActiveTechId(tech.id)}
                  className={`w-full text-left p-4.5 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-4 cursor-pointer ${
                    isSelected
                      ? 'bg-[#102334] border-[#00D5FF] text-[#F4F7FA] shadow-[0_0_30px_rgba(0,213,255,0.25)] translate-x-1'
                      : 'bg-[#0B1B2B]/80 border-[#F4F7FA]/10 text-[#9BAAB7] hover:bg-[#102334]/80 hover:text-[#F4F7FA] hover:border-[#F4F7FA]/20'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="font-mono text-xs font-semibold text-[#00D5FF] tabular-nums">
                      {tech.order}
                    </span>
                    <div className={`p-2 rounded-xl ${isSelected ? 'bg-[#00D5FF]/20 text-[#00D5FF]' : 'bg-[#071421] text-[#9BAAB7]'}`}>
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <div className="truncate">
                      <p className="text-sm font-bold truncate text-[#F4F7FA]">{tech.name}</p>
                      <p className="text-[11px] text-[#9BAAB7] font-mono">{tech.role}</p>
                    </div>
                  </div>
                  <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${isSelected ? 'text-[#00D5FF] translate-x-1' : 'text-[#9BAAB7]/40'}`} />
                </button>
              );
            })}
          </div>

          {/* Right Inspection Panel with Radiograph Viewer */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-[#102334] border border-[#00D5FF]/40 rounded-3xl p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-xl space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F4F7FA]/10 pb-5">
                <div>
                  <span className="text-xs font-mono text-[#00D5FF] uppercase tracking-widest font-bold">
                    Module {activeTech.order} · {activeTech.role}
                  </span>
                  <h2 className="text-2xl font-bold text-[#F4F7FA] mt-1">{activeTech.name}</h2>
                </div>
                <div className="px-3.5 py-1.5 rounded-xl bg-[#00D5FF]/10 border border-[#00D5FF]/40 font-mono text-xs font-semibold text-[#00D5FF]">
                  Signal: <strong className="text-white">{activeTech.outputSignal}</strong>
                </div>
              </div>

              <p className="text-sm sm:text-base text-[#F4F7FA]/90 leading-relaxed font-normal">
                {activeTech.summary}
              </p>

              {/* X-Ray Radiograph Viewer Stage */}
              <div className="rounded-2xl overflow-hidden border border-[#F4F7FA]/15">
                <RadiographViewer revealSequence={false} initialOverlayMode="localisation" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
                <div className="p-4 rounded-xl bg-[#071421] border border-[#F4F7FA]/10 space-y-1">
                  <span className="font-mono text-[#00D5FF] font-semibold">Design Mechanism</span>
                  <p className="text-[#9BAAB7] leading-relaxed">{activeTech.mechanism}</p>
                </div>
                <div className="p-4 rounded-xl bg-[#071421] border border-[#F4F7FA]/10 space-y-1">
                  <span className="font-mono text-[#19B9A5] font-semibold">Clinical Significance</span>
                  <p className="text-[#9BAAB7] leading-relaxed">{activeTech.clinicalSignificance}</p>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* CTA Banner */}
        <div className="pt-10 flex justify-center">
          <Link
            to="/how-it-works"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#00D5FF] text-[#071421] text-xs font-bold tracking-wide shadow-lg hover:brightness-110 transition-all"
          >
            <span>Inspect Pipeline Execution</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </div>
  );
}
