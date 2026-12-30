import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileText, Compass, BrainCircuit, Eye } from 'lucide-react';
import { RadiographViewer } from '../components/imaging/RadiographViewer';
import { SectionHeader } from '../components/common/SectionHeader';

const FOUR_PROCESS_STAGES = [
  {
    step: '01',
    title: 'Upload X-ray',
    subtitle: 'Standardised Intake',
    description: 'Ingest raw DICOM or radiographic images with resolution preservation & edge conditioning.',
    icon: FileText,
  },
  {
    step: '02',
    title: 'Image Processing',
    subtitle: 'Anatomical Screening',
    description: 'Identify skeletal region and verify view orientation before running diagnostic encoders.',
    icon: Compass,
  },
  {
    step: '03',
    title: 'AI Analysis',
    subtitle: 'Neural Feature Extraction',
    description: 'Evaluate cortical continuity, localize ROI bounding boxes, and compute calibrated confidence.',
    icon: BrainCircuit,
  },
  {
    step: '04',
    title: 'Review Results',
    subtitle: 'Clinician Verification',
    description: 'Inspect spatial grounding, explainability heatmaps, and report findings with human review.',
    icon: Eye,
  },
];

export function HowItWorksPage() {
  const [activeStageIndex, setActiveStageIndex] = useState<number>(0);

  return (
    <div className="how-it-works-section min-h-screen py-16 sm:py-24 font-sans text-[#F7FBF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">

        {/* Header */}
        <SectionHeader
          indexLabel="Process-Oriented Architecture"
          title="How FractureGuard AI Evaluates Radiographs Safely"
          description="Follow the 4-stage analytical sequence—from initial anatomical intake to spatial fracture localisation, attribution, and clinician-reviewed reporting."
          badgeClass="text-[#38D996]"
          titleClass="text-[#F7FBF8]"
          descClass="text-[#A8F0D0]/80"
        />

        {/* 4-Step Horizontal Process Timeline on Desktop / Vertical on Mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {FOUR_PROCESS_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isSelected = idx === activeStageIndex;
            return (
              <button
                key={stage.step}
                type="button"
                onClick={() => setActiveStageIndex(idx)}
                className={`text-left p-8 rounded-3xl border transition-all duration-300 cursor-pointer flex flex-col justify-between space-y-6 ${
                  isSelected
                    ? 'bg-[#0a1f1a] border-[#A8F0D0] shadow-[0_0_30px_rgba(56,217,150,0.3)] translate-y-[-4px]'
                    : 'bg-[#0a1f1a]/80 border-[#38D996]/30 hover:border-[#38D996]/60'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-3xl font-black text-[#38D996]">
                      {stage.step}
                    </span>
                    <span className="text-[11px] font-mono text-[#A8F0D0] px-2.5 py-1 rounded-full bg-[#102D25] border border-[#38D996]/30">
                      {stage.subtitle}
                    </span>
                  </div>

                  <div className={`p-3.5 rounded-2xl w-fit ${isSelected ? 'bg-[#38D996] text-[#102D25]' : 'bg-[#38D996]/20 text-[#38D996]'}`}>
                    <Icon className="w-6 h-6" />
                  </div>

                  <h3 className="text-xl font-bold text-[#F7FBF8]">
                    {stage.title}
                  </h3>

                  <p className="text-sm text-[#A8F0D0]/90 leading-relaxed font-normal">
                    {stage.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#38D996]/20 flex items-center justify-between text-xs text-[#38D996] font-bold">
                  <span>Phase Executed</span>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Live Radiograph Viewer Inspection */}
        <div className="bg-[#0a1f1a] border border-[#38D996]/40 rounded-3xl p-6 sm:p-10 space-y-6 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#38D996]/20 pb-5">
            <div>
              <span className="text-xs font-mono font-bold text-[#38D996] uppercase tracking-widest">
                Interactive Viewer Stage · Step {FOUR_PROCESS_STAGES[activeStageIndex].step} of 04
              </span>
              <h3 className="text-2xl font-bold text-white mt-1">
                {FOUR_PROCESS_STAGES[activeStageIndex].title} ({FOUR_PROCESS_STAGES[activeStageIndex].subtitle})
              </h3>
            </div>
            <Link
              to="/professional/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#38D996] text-[#102D25] text-xs font-bold shadow transition-all hover:brightness-110"
            >
              <span>Launch Clinical Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="rounded-2xl overflow-hidden border border-[#38D996]/20">
            <RadiographViewer revealSequence={false} initialOverlayMode="localisation" />
          </div>
        </div>

      </div>
    </div>
  );
}
