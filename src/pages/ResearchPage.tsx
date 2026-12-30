import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { RESEARCH_PILLARS, TEAM_INFO } from '../data/platformData';
import { SectionHeader } from '../components/common/SectionHeader';

export function ResearchPage() {
  const [labImgError, setLabImgError] = useState(false);

  return (
    <div className="research-section min-h-screen py-16 sm:py-24 font-sans text-[#F7F5FF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">

        {/* Header */}
        <SectionHeader
          indexLabel="Scientific Research Atmosphere"
          title="Investigating Trustworthy Uncertainty in Orthopedic Radiography"
          description="FractureGuard AI is designed as a scientific foundation for studying how confidence calibration, decomposed uncertainty, explainability, and out-of-distribution detection interact in bone fracture imaging."
          badgeClass="text-[#8B72FF]"
          titleClass="text-[#F7F5FF]"
          descClass="text-[#C8B9FF]/80"
        />

        {/* Hero Editorial Block */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="text-xs font-mono font-bold text-[#8B72FF] uppercase tracking-widest">
              Methodology Focus · Team {TEAM_INFO.teamName}
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#F7F5FF] leading-tight">
              Calibrated Reasoning in Musculoskeletal Vision
            </h2>
            <p className="text-base text-[#C8B9FF]/90 leading-relaxed font-normal">
              Rather than attempting to replace human diagnostic expertise, our research track focuses on rendering uncertainty boundaries visible and constructing faithful saliency heatmaps tuned specifically for bone fracture detection.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-[#8B72FF]/40 bg-[#180e30] aspect-[16/10] shadow-2xl">
            {!labImgError ? (
              <img
                src={TEAM_INFO.researchImage}
                alt="Diagnostic radiology workstation in calibrated research setting"
                referrerPolicy="no-referrer"
                onError={() => setLabImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[#C8B9FF]">
                <BookOpen className="w-8 h-8 text-[#8B72FF] mb-2" />
                <p className="text-sm font-bold text-[#F7F5FF]">
                  Radiology Research Environment
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Four Scientific Pillars (Publication Cards) */}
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
                <p className="text-xs font-mono text-[#8B72FF]">Core Principles:</p>
                <ul className="space-y-2 text-xs text-[#F7F5FF]/90">
                  {pillar.principles.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C8B9FF] shrink-0 mt-1.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        {/* Evaluation Metrics Lexicon */}
        <div className="p-8 sm:p-10 rounded-3xl bg-[#180e30] border border-[#8B72FF]/40 space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold text-[#8B72FF] uppercase tracking-widest">
              Methodology &amp; Metric Lexicon
            </span>
            <h3 className="text-xl font-bold text-white">Evaluation Metrics Lexicon</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
            <div className="p-4.5 rounded-2xl bg-[#21143D] border border-[#C8B9FF]/30 space-y-1.5">
              <span className="font-mono font-bold text-[#8B72FF]">AUROC</span>
              <p className="font-bold text-white">Area Under Receiver Operating Characteristic</p>
              <p className="text-[#C8B9FF]/80 leading-relaxed">Measures global ranking quality across decision thresholds.</p>
            </div>

            <div className="p-4.5 rounded-2xl bg-[#21143D] border border-[#C8B9FF]/30 space-y-1.5">
              <span className="font-mono font-bold text-[#C8B9FF]">AUPRC</span>
              <p className="font-bold text-white">Area Under Precision-Recall Curve</p>
              <p className="text-[#C8B9FF]/80 leading-relaxed">Evaluates trade-off under class imbalance on hairline fracture cases.</p>
            </div>

            <div className="p-4.5 rounded-2xl bg-[#21143D] border border-[#C8B9FF]/30 space-y-1.5">
              <span className="font-mono font-bold text-[#8B72FF]">Dice Coefficient</span>
              <p className="font-bold text-white">Sørensen–Dice Overlap Index</p>
              <p className="text-[#C8B9FF]/80 leading-relaxed">Quantifies pixel overlap between predicted mask and bone boundary.</p>
            </div>

            <div className="p-4.5 rounded-2xl bg-[#21143D] border border-[#C8B9FF]/30 space-y-1.5">
              <span className="font-mono font-bold text-[#C8B9FF]">IoU (Jaccard Index)</span>
              <p className="font-bold text-white">Intersection over Union</p>
              <p className="text-[#C8B9FF]/80 leading-relaxed">Measures spatial bounding box accuracy relative to true fracture bounds.</p>
            </div>

            <div className="p-4.5 rounded-2xl bg-[#21143D] border border-[#C8B9FF]/30 space-y-1.5">
              <span className="font-mono font-bold text-[#8B72FF]">ECE</span>
              <p className="font-bold text-white">Expected Calibration Error</p>
              <p className="text-[#C8B9FF]/80 leading-relaxed">Quantifies discrepancy between predicted confidence and empirical accuracy.</p>
            </div>

            <div className="p-4.5 rounded-2xl bg-[#21143D] border border-[#C8B9FF]/30 space-y-1.5">
              <span className="font-mono font-bold text-[#C8B9FF]">Brier Score</span>
              <p className="font-bold text-white">Mean Squared Probability Error</p>
              <p className="text-[#C8B9FF]/80 leading-relaxed">Measures squared probability error, penalizing overconfident misclassifications.</p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="pt-6 flex justify-center">
          <Link
            to="/medical-disclaimer"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#8B72FF] text-white text-xs font-bold tracking-wide shadow-lg hover:brightness-110 transition-all"
          >
            <span>Read Research &amp; Clinical Disclaimer</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </div>
  );
}
