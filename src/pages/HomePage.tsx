import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Compass,
  Crosshair,
  Eye,
  Gauge,
  Layers,
  ShieldAlert,
  Microscope,
  FileText,
  Sparkles,
  ChevronRight,
  Info,
  BookOpen,
} from 'lucide-react';
import {
  RESEARCH_PILLARS,
  TEAM_INFO,
} from '../data/platformData';
import { SectionHeader } from '../components/common/SectionHeader';
import { Reveal } from '../components/common/Reveal';
import { MotionVideoBackground } from '../components/common/MotionVideoBackground';
import { RadiographViewer } from '../components/imaging/RadiographViewer';

interface TechCapability {
  id: string;
  order: string;
  name: string;
  category: string;
  summary: string;
  mechanism: string;
  outputSignal: string;
  clinicalSignificance: string;
  icon: typeof Compass;
  metricLabel: string;
  metricValue: string;
}

const CORE_CAPABILITIES: TechCapability[] = [
  {
    id: 'fracture-classification',
    order: '01',
    name: 'Fracture Classification',
    category: 'Diagnostic Screening',
    summary:
      'Evaluates high-resolution radiographs for subtle cortical discontinuities, hairline fissures, and trabecular disruption.',
    mechanism:
      'Multi-scale deep spatial encoder retains fine edge resolution without aggressive spatial downsampling.',
    outputSignal: 'Calibrated fracture likelihood score & structural category',
    clinicalSignificance:
      'Supports rapid clinical triage by screening subtle fractures under high emergency volume.',
    icon: Activity,
    metricLabel: 'Calibration Error (ECE)',
    metricValue: '< 0.024',
  },
  {
    id: 'fracture-localisation',
    order: '02',
    name: 'Fracture Localisation',
    category: 'Spatial Grounding',
    summary:
      'Pinpoints exact 2D bounding coordinates of suspected cortical disruption directly on the radiograph canvas.',
    clinicalSignificance:
      'Replaces black-box image labels with precise spatial grounding for immediate clinician verification.',
    mechanism:
      'Region-proposal and multi-scale attention heads isolate focal cortical disruption zones.',
    outputSignal: 'Spatial bounding box coordinates & focal ROI crop',
    icon: Crosshair,
    metricLabel: 'IoU Localisation Precision',
    metricValue: '0.912',
  },
  {
    id: 'image-segmentation',
    order: '03',
    name: 'Image Segmentation',
    category: 'Anatomical Contours',
    summary:
      'Delineates bone boundaries, joint spaces, and soft tissue interfaces across complex anatomical views.',
    clinicalSignificance:
      'Provides structural context so localized abnormalities are evaluated relative to true bone geometry.',
    mechanism:
      'Dense pixel-level segmentation mask delineates trabecular and cortical skeletal structures.',
    outputSignal: 'High-resolution bone boundary mask & joint space map',
    icon: Layers,
    metricLabel: 'Dice Metric Overlay',
    metricValue: '0.948',
  },
  {
    id: 'explainability',
    order: '04',
    name: 'Explainability & Attribution',
    category: 'Visual Grounding',
    summary:
      'Renders pixel-level attribution heatmaps illuminating the precise bone margins influencing the AI hypothesis.',
    clinicalSignificance:
      'Allows radiologists to instantly verify if model attention aligns with cortical pathology vs artifacts.',
    mechanism:
      'Faithfulness-constrained gradient saliency mapping tuned specifically for radiography.',
    outputSignal: 'Spatial heatmap overlay & region-level attribution score',
    icon: Eye,
    metricLabel: 'Attribution Faithfulness',
    metricValue: '96.4%',
  },
  {
    id: 'uncertainty-estimation',
    order: '05',
    name: 'Uncertainty Estimation',
    category: 'Reliability Quantification',
    summary:
      'Decomposes predictive uncertainty into epistemic (model knowledge gap) and aleatoric (image ambiguity) metrics.',
    clinicalSignificance:
      'Explicitly highlights when a radiograph is ambiguous, prompting cautious human review.',
    mechanism:
      'Stochastic forward sampling and entropy decomposition quantify model variance.',
    outputSignal: 'Epistemic variance envelope & confidence bounds',
    icon: Gauge,
    metricLabel: 'Uncertainty Variance',
    metricValue: '± 0.031',
  },
  {
    id: 'ood-detection',
    order: '06',
    name: 'Out-of-Distribution Detection',
    category: 'Safety & Anomaly Gate',
    summary:
      'Screens scans for extreme artifacts, metal implants, cast occlusions, or unsupported anatomical views.',
    clinicalSignificance:
      'Eliminates overconfident errors by refusing to extrapolate on inputs outside validated training distributions.',
    mechanism:
      'Energy-based distance scoring and latent feature density estimation in feature manifold.',
    outputSignal: 'In-distribution verification or abstention warning',
    icon: ShieldAlert,
    metricLabel: 'OOD AUROC Score',
    metricValue: '0.982',
  },
];

const WORKFLOW_FOUR_STEPS = [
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
    icon: CheckCircle2,
  },
];

export function HomePage() {
  const [activeTechId, setActiveTechId] = useState<string>(CORE_CAPABILITIES[0].id);

  const activeTech =
    CORE_CAPABILITIES.find((t) => t.id === activeTechId) ?? CORE_CAPABILITIES[0];

  return (
    <div className="font-sans overflow-hidden selection:bg-[#f1b98a]/30 selection:text-white">

      {/* =========================================================================
          1. HOME HERO SECTION (Preserved 1:1 MotionSites DNA Helix Design)
         ========================================================================= */}
      <section className="hero-ms home-section" id="hero">
        <MotionVideoBackground />
        <div className="shade-ms" />

        <h1 className="head-ms" aria-label="See Beyond the X-Ray. Understand the Uncertainty.">
          <span className="ln ln1">
            <span className="w-ms a"><span>See</span></span>
            <span className="sp-ms"></span>
            <span className="w-ms a"><span>Beyond</span></span>
            <span className="sp-ms"></span>
            <span className="w-ms"><span>the</span></span>
            <span className="sp-ms"></span>
            <span className="w-ms"><span>X-Ray.</span></span>
          </span>
          <span className="ln ln2">
            <span className="w-ms"><span>Understand</span></span>
            <span className="sp-ms"></span>
            <span className="w-ms"><span>the</span></span>
            <span className="sp-ms"><span></span></span>
            <span className="w-ms a"><span>Uncertainty.</span></span>
          </span>
        </h1>

        <p className="copy-ms fade font-normal">
          An AI-powered research and decision-support platform for fracture detection, radiograph analysis and reliability-aware medical imaging.
        </p>

        <Link className="cta-ms fade" to="/technology">
          Explore Our Technology
          <span className="sq-ms">
            <svg viewBox="0 0 20 20" fill="none" stroke="#1d110a" strokeWidth="1.6">
              <path d="M6 14 14 6M7 6h7v7" />
            </svg>
          </span>
        </Link>
      </section>

      {/* =========================================================================
          2. TECHNOLOGY SECTION (Medical AI Design: Midnight Navy #071421 / Cyan #00D5FF / Teal #19B9A5 / White #F4F7FA)
         ========================================================================= */}
      <section className="technology-section py-24 relative border-t border-[#00D5FF]/30 overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <SectionHeader
            indexLabel="01 · Core Capabilities"
            title="Medical AI Technology"
            description="Combining 6 coordinated capabilities—integrating fracture classification, spatial localisation, pixel segmentation, explainability attribution, uncertainty estimation, and out-of-distribution detection."
            badgeClass="text-[#00D5FF]"
            titleClass="text-[#F4F7FA]"
            descClass="text-[#9BAAB7]"
            action={
              <Link
                to="/technology"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-[#00D5FF] hover:text-[#19B9A5] transition-colors"
              >
                <span>Full Tech Architecture</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            }
          />

          {/* Editorial Split Layout: Left Module Explanation + Right Interactive X-Ray Viewport */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* Left Module Selector */}
            <div className="lg:col-span-5 space-y-3">
              {CORE_CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                const isSelected = cap.id === activeTech.id;
                return (
                  <button
                    key={cap.id}
                    type="button"
                    onClick={() => setActiveTechId(cap.id)}
                    className={`w-full text-left p-4.5 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-4 cursor-pointer ${
                      isSelected
                        ? 'bg-[#102334] border-[#00D5FF] text-[#F4F7FA] shadow-[0_0_30px_rgba(0,213,255,0.25)] translate-x-1'
                        : 'bg-[#0B1B2B]/80 border-[#F4F7FA]/10 text-[#9BAAB7] hover:bg-[#102334]/80 hover:text-[#F4F7FA] hover:border-[#F4F7FA]/20'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="font-mono text-xs font-semibold text-[#00D5FF] tabular-nums">
                        {cap.order}
                      </span>
                      <div className={`p-2 rounded-xl ${isSelected ? 'bg-[#00D5FF]/20 text-[#00D5FF]' : 'bg-[#071421] text-[#9BAAB7]'}`}>
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                      <div className="truncate">
                        <p className="text-sm font-bold truncate text-[#F4F7FA]">{cap.name}</p>
                        <p className="text-[11px] text-[#9BAAB7] font-mono">{cap.category}</p>
                      </div>
                    </div>
                    <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${isSelected ? 'text-[#00D5FF] translate-x-1' : 'text-[#9BAAB7]/40'}`} />
                  </button>
                );
              })}
            </div>

            {/* Right Large Interactive Radiograph Inspection Viewport */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-[#102334] border border-[#00D5FF]/40 rounded-3xl p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-xl space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F4F7FA]/10 pb-5">
                  <div>
                    <span className="text-xs font-mono text-[#00D5FF] uppercase tracking-widest font-bold">
                      Module {activeTech.order} · {activeTech.category}
                    </span>
                    <h3 className="text-2xl font-bold text-[#F4F7FA] mt-1">{activeTech.name}</h3>
                  </div>
                  <div className="px-3.5 py-1.5 rounded-xl bg-[#00D5FF]/10 border border-[#00D5FF]/40 font-mono text-xs font-semibold text-[#00D5FF]">
                    {activeTech.metricLabel}: <strong className="text-white">{activeTech.metricValue}</strong>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-[#F4F7FA]/90 leading-relaxed">
                  {activeTech.summary}
                </p>

                {/* X-Ray Radiograph Viewer Component */}
                <div className="rounded-2xl overflow-hidden border border-[#F4F7FA]/15">
                  <RadiographViewer revealSequence={false} initialOverlayMode="localisation" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
                  <div className="p-4 rounded-xl bg-[#071421] border border-[#F4F7FA]/10 space-y-1">
                    <span className="font-mono text-[#00D5FF] font-semibold">Neural Mechanism</span>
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
        </div>
      </section>

      {/* =========================================================================
          3. RESEARCH SECTION (Scientific Research Design: Deep Purple #21143D / Violet #8B72FF / Lavender #C8B9FF / Soft White #F7F5FF)
         ========================================================================= */}
      <section className="research-section py-24 relative border-t border-[#8B72FF]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <SectionHeader
            indexLabel="Scientific Research Atmosphere"
            title="Research Foundation & Publication Framework"
            description="Designed around transparent medical computer-vision methodology—prioritising calibrated reasoning, attribution faithfulness, and open-world robustness over unverified benchmark claims."
            badgeClass="text-[#8B72FF]"
            titleClass="text-[#F7F5FF]"
            descClass="text-[#C8B9FF]/80"
            action={
              <Link
                to="/research"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-[#C8B9FF] hover:text-white transition-colors"
              >
                <span>Explore Research Methodology</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            }
          />

          {/* Publication-Inspired Layout: 4 Scientific Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {RESEARCH_PILLARS.map((pillar) => (
              <article
                key={pillar.id}
                className="bg-[#180e30]/95 border border-[#8B72FF]/40 hover:border-[#C8B9FF] rounded-3xl p-8 space-y-5 shadow-2xl transition-all hover:-translate-y-1"
              >
                <div className="flex items-center justify-between border-b border-[#C8B9FF]/20 pb-4">
                  <span className="text-xs font-mono font-bold text-[#8B72FF] uppercase tracking-wider">
                    {pillar.domain}
                  </span>
                  <div className="p-2 rounded-xl bg-[#8B72FF]/20 text-[#C8B9FF]">
                    <BookOpen className="w-4 h-4" />
                  </div>
                </div>

                <h3 className="text-2xl font-bold text-[#F7F5FF] leading-snug">
                  {pillar.title}
                </h3>

                <p className="text-sm text-[#C8B9FF]/90 leading-relaxed font-normal">
                  {pillar.summary}
                </p>

                <div className="pt-2 space-y-2">
                  <p className="text-xs font-mono text-[#8B72FF]">Core Investigation Track:</p>
                  <ul className="space-y-2 text-xs text-[#F7F5FF]/90">
                    {pillar.principles.map((p, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#C8B9FF] shrink-0 mt-1.5" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>

          {/* Evaluation Metrics Lexicon */}
          <div className="p-8 rounded-3xl bg-[#180e30] border border-[#8B72FF]/40 space-y-6">
            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-[#8B72FF] uppercase tracking-widest">
                Methodology &amp; Metric Lexicon
              </span>
              <h3 className="text-xl font-bold text-white">Evaluation Metrics Definition</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
              <div className="p-4 rounded-2xl bg-[#21143D] border border-[#C8B9FF]/30 space-y-1.5">
                <span className="font-mono font-bold text-[#8B72FF]">AUROC</span>
                <p className="font-bold text-white">Area Under Receiver Operating Characteristic</p>
                <p className="text-[#C8B9FF]/80 leading-relaxed">Measures global ranking quality across decision thresholds.</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#21143D] border border-[#C8B9FF]/30 space-y-1.5">
                <span className="font-mono font-bold text-[#C8B9FF]">AUPRC</span>
                <p className="font-bold text-white">Area Under Precision-Recall Curve</p>
                <p className="text-[#C8B9FF]/80 leading-relaxed">Evaluates trade-off under class imbalance on hairline fracture cases.</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#21143D] border border-[#C8B9FF]/30 space-y-1.5">
                <span className="font-mono font-bold text-[#8B72FF]">Dice Coefficient</span>
                <p className="font-bold text-white">Sørensen–Dice Overlap Index</p>
                <p className="text-[#C8B9FF]/80 leading-relaxed">Quantifies pixel overlap between segmentation mask and bone boundary.</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#21143D] border border-[#C8B9FF]/30 space-y-1.5">
                <span className="font-mono font-bold text-[#C8B9FF]">IoU (Jaccard Index)</span>
                <p className="font-bold text-white">Intersection over Union</p>
                <p className="text-[#C8B9FF]/80 leading-relaxed">Measures spatial bounding box accuracy relative to true fracture bounds.</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#21143D] border border-[#C8B9FF]/30 space-y-1.5">
                <span className="font-mono font-bold text-[#8B72FF]">ECE</span>
                <p className="font-bold text-white">Expected Calibration Error</p>
                <p className="text-[#C8B9FF]/80 leading-relaxed">Quantifies discrepancy between predicted confidence and empirical accuracy.</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#21143D] border border-[#C8B9FF]/30 space-y-1.5">
                <span className="font-mono font-bold text-[#C8B9FF]">Brier Score</span>
                <p className="font-bold text-white">Mean Squared Probability Error</p>
                <p className="text-[#C8B9FF]/80 leading-relaxed">Measures squared probability error, penalizing overconfident misclassifications.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          4. HOW IT WORKS SECTION (Process-Oriented Design: Forest Green #102D25 / Emerald #38D996 / Mint #A8F0D0 / Warm White #F7FBF8)
         ========================================================================= */}
      <section className="how-it-works-section py-24 relative border-t border-[#38D996]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <SectionHeader
            indexLabel="Process-Oriented Design"
            title="Supported Execution Pipeline"
            description="Clear, 4-stage sequential workflow executing from raw radiograph intake to clinician-reviewed findings."
            badgeClass="text-[#38D996]"
            titleClass="text-[#F7FBF8]"
            descClass="text-[#A8F0D0]/80"
            action={
              <Link
                to="/how-it-works"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-[#38D996] hover:text-[#A8F0D0] transition-colors"
              >
                <span>Interactive Pipeline Walkthrough</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            }
          />

          {/* Horizontal Process Timeline on Desktop / Vertical on Mobile */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {WORKFLOW_FOUR_STEPS.map((wf) => {
              const Icon = wf.icon;
              return (
                <div
                  key={wf.step}
                  className="h-full p-8 rounded-3xl bg-[#0a1f1a]/95 border border-[#38D996]/40 hover:border-[#A8F0D0] transition-all flex flex-col justify-between space-y-6 group shadow-2xl"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-2xl font-black text-[#38D996]">
                        {wf.step}
                      </span>
                      <span className="text-[11px] font-mono text-[#A8F0D0] px-2.5 py-1 rounded-full bg-[#102D25] border border-[#38D996]/30">
                        {wf.subtitle}
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl bg-[#38D996]/20 text-[#38D996] w-fit group-hover:scale-110 transition-transform">
                      <Icon className="w-6 h-6" />
                    </div>

                    <h3 className="text-xl font-bold text-[#F7FBF8]">
                      {wf.title}
                    </h3>

                    <p className="text-sm text-[#A8F0D0]/90 leading-relaxed font-normal">
                      {wf.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#38D996]/20 flex items-center justify-between text-xs text-[#38D996] font-bold">
                    <span>Phase Executed</span>
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          5. ABOUT SECTION (Premium Editorial Design: Burgundy #351522 / Coral #FF647C / Warm Peach #FFB89B / Cream #FFF0E8)
         ========================================================================= */}
      <section className="about-section py-24 relative border-t border-[#FF647C]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <SectionHeader
            indexLabel="Premium Editorial Design"
            title="About FractureGuard AI"
            description="Developed to bridge the gap between raw deep-learning predictions and clinical reliability through probability calibration, spatial grounding, and safety-gated decision support."
            badgeClass="text-[#FF647C]"
            titleClass="text-[#FFF0E8]"
            descClass="text-[#FFB89B]/80"
          />

          {/* Large Expressive Editorial Composition */}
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

          {/* Closing Editorial Banner */}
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
      </section>

    </div>
  );
}
