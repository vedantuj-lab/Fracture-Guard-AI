import React, { useState } from 'react';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Stethoscope,
  Crosshair,
  ShieldAlert,
  Microscope,
  Cpu,
  CheckCircle2,
  BrainCircuit,
  Eye,
  Activity,
  KeyRound,
} from 'lucide-react';

interface GuidedDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface DemoStep {
  stepNumber: number;
  title: string;
  subtitle: string;
  description: string;
  icon: typeof Sparkles;
  keyPoints: string[];
  gradient: string;
  accentColor: string;
}

const DEMO_STEPS: DemoStep[] = [
  {
    stepNumber: 1,
    title: 'Welcome to FractureGuard AI',
    subtitle: 'Next-Generation Medical Vision Engine',
    description:
      'FractureGuard AI is an AI-powered medical imaging research platform designed to detect and localise suspected bone fractures while evaluating prediction reliability and model uncertainty.',
    icon: BrainCircuit,
    keyPoints: [
      'Detects subtle hairline & cortical bone disruptions',
      'Provides 2D spatial bounding box ROI grounding',
      'Evaluates epistemic & aleatoric model uncertainty',
      'Screens out-of-distribution inputs via active Safety Gates',
    ],
    gradient: 'from-[#8B72FF] via-[#00D5FF] to-[#19B9A5]',
    accentColor: '#00D5FF',
  },
  {
    stepNumber: 2,
    title: 'Clinical Reviewer Workflow',
    subtitle: 'Medical Professional Dashboard',
    description:
      'Clinicians ingest PA/AP radiographs, review automated cortical disruption bounding boxes, inspect explainability heatmaps, and generate PACS-ready clinical reports.',
    icon: Stethoscope,
    keyPoints: [
      'Seeded with 24 demonstration analysis records',
      'Patient reference tracking (FG-DEMO-001 through FG-DEMO-005)',
      'Window contrast adjustments & focal region magnification',
      'Exportable PDF reports with verified clinician sign-off',
    ],
    gradient: 'from-[#19B9A5] to-[#38D996]',
    accentColor: '#38D996',
  },
  {
    stepNumber: 3,
    title: 'Visualisation & Spatial Grounding',
    subtitle: 'Transparent Cortical Attribution',
    description:
      'Instead of opaque black-box likelihood scores, FractureGuard AI projects exact 2D bounding boxes and pixel-level attribution saliency heatmaps directly on the radiograph viewport.',
    icon: Eye,
    keyPoints: [
      'Original X-Ray vs Anatomical Landmarks vs ROI overlay',
      'Faithfulness-constrained gradient saliency mapping',
      'Suppresses soft-tissue false positives & hospital marker artifacts',
      'Optimized for dark PACS reading environments',
    ],
    gradient: 'from-[#00D5FF] to-[#8B72FF]',
    accentColor: '#00D5FF',
  },
  {
    stepNumber: 4,
    title: 'Fracture Localisation & Detection',
    subtitle: 'Region-Proposal Neural Heads',
    description:
      'Multi-scale deep encoders isolate fine cortical edge gradients, flagging hairline fissures and trabecular disruption across wrists, ankles, shoulders, and leg shafts.',
    icon: Crosshair,
    keyPoints: [
      'High-resolution spatial feature retention',
      'Calibrated likelihood scores (e.g. 0.94 ± 0.03)',
      'Tight 2D bounding box coordinate output',
      'Dual-path feature verification for subtle fractures',
    ],
    gradient: 'from-[#FF647C] to-[#FF9B54]',
    accentColor: '#FF647C',
  },
  {
    stepNumber: 5,
    title: 'Uncertainty Estimation & Safety Gate',
    subtitle: 'Reliability-Aware Medical AI',
    description:
      'When a radiograph is blurry, cast-occluded, or outside the validated training distribution, FractureGuard AI raises epistemic variance or abstains to prevent silent overconfidence.',
    icon: ShieldAlert,
    keyPoints: [
      'Temperature-scaled confidence calibration (ECE < 0.024)',
      'Decomposed epistemic knowledge gap & aleatoric noise',
      '4 Safety Gate outcomes (PASS, REVIEW FLAGGED, OOD, ABSTAINED)',
      'Eliminates overconfident false positive errors',
    ],
    gradient: 'from-[#FF9B54] to-[#F4C56A]',
    accentColor: '#FF9B54',
  },
  {
    stepNumber: 6,
    title: 'Researcher Model Laboratory',
    subtitle: 'Model Evaluation & Experimentation',
    description:
      'Imaging researchers benchmark vision backbones (DenseNet121, ResNet50, EfficientNet-B0, YOLOv8, U-Net) across open clinical datasets (FracAtlas, GRAZPEDWRI-DX, MURA).',
    icon: Microscope,
    keyPoints: [
      'ROC & Precision-Recall curve comparisons',
      'Reliability calibration diagrams & coverage-risk analysis',
      'Cross-dataset generalization & failure mode intelligence',
      'Seeded experiments (FG-EXP-001 through FG-EXP-003)',
    ],
    gradient: 'from-[#8B72FF] to-[#00D5FF]',
    accentColor: '#8B72FF',
  },
  {
    stepNumber: 7,
    title: 'System Governance & Administration',
    subtitle: 'Administrator Console & Security',
    description:
      'System administrators manage role-based permissions, monitor API latency and storage health, inspect audit logs, and enforce security policies.',
    icon: KeyRound,
    keyPoints: [
      'Role-based access control (Doctor, Researcher, Admin)',
      'Real-time system health monitoring & API latency',
      'Audit log tracking of all login and analysis actions',
      'Seeded demonstration data reset controls',
    ],
    gradient: 'from-[#F4C56A] to-[#FFF0D9]',
    accentColor: '#F4C56A',
  },
];

export const GuidedDemoModal: React.FC<GuidedDemoModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  if (!isOpen) return null;

  const currentStep = DEMO_STEPS[currentStepIndex];
  const StepIcon = currentStep.icon;
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === DEMO_STEPS.length - 1;

  const handleNext = () => {
    if (isLastStep) {
      onClose();
      setCurrentStepIndex(0);
    } else {
      setCurrentStepIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (!isFirstStep) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071421]/90 backdrop-blur-xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#102334] border border-[#fbeee3]/20 rounded-3xl shadow-[0_30px_90px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col justify-between">

        {/* Top Header Bar */}
        <div className="p-6 bg-[#071421]/80 border-b border-[#fbeee3]/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-xl bg-gradient-to-r ${currentStep.gradient} text-[#071421] font-bold`}>
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-mono font-bold text-[#00D5FF] uppercase tracking-wider">
                Guided Demonstration Tour · Step {currentStep.stepNumber} of {DEMO_STEPS.length}
              </p>
              <h3 className="text-lg font-bold text-[#fbeee3]">{currentStep.title}</h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close guided demo"
            className="p-2 rounded-xl bg-[#150a05] text-[#fbeee3]/70 hover:text-white hover:bg-[#221008] border border-[#fbeee3]/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Body Content */}
        <div className="p-8 space-y-6">

          {/* Subtitle Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#150a05] border border-[#fbeee3]/15 text-xs font-mono text-[#f1b98a]">
            <StepIcon className="w-3.5 h-3.5" />
            <span>{currentStep.subtitle}</span>
          </div>

          {/* Step Description */}
          <p className="text-base text-[#fbeee3]/90 leading-relaxed font-normal">
            {currentStep.description}
          </p>

          {/* Key Highlights Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {currentStep.keyPoints.map((point, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-[#150a05]/70 border border-[#fbeee3]/10 flex items-start gap-2.5"
              >
                <CheckCircle2
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: currentStep.accentColor }}
                />
                <span className="text-xs text-[#fbeee3]/80 leading-snug">{point}</span>
              </div>
            ))}
          </div>

          {/* Progress Bar Indicator */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#fbeee3]/60">
              <span>Tour Progress</span>
              <span>{Math.round(((currentStepIndex + 1) / DEMO_STEPS.length) * 100)}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#150a05] overflow-hidden">
              <div
                className={`h-full bg-gradient-to-r ${currentStep.gradient} transition-all duration-300`}
                style={{ width: `${((currentStepIndex + 1) / DEMO_STEPS.length) * 100}%` }}
              />
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-6 bg-[#071421]/90 border-t border-[#fbeee3]/10 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-[#fbeee3]/60 hover:text-white hover:bg-[#150a05] transition-colors cursor-pointer"
          >
            Skip Walkthrough
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrev}
              disabled={isFirstStep}
              className="px-4 py-2.5 rounded-xl bg-[#150a05] hover:bg-[#221008] disabled:opacity-40 disabled:cursor-not-allowed border border-[#fbeee3]/12 text-xs font-semibold text-[#fbeee3] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#F4C56A] to-[#FFF0D9] text-[#1d110a] text-xs font-bold shadow-lg hover:brightness-105 transition-all inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{isLastStep ? 'Finish Tour' : 'Next Step'}</span>
              {!isLastStep && <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
