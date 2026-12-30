import { useState } from 'react';
import { AlertOctagon, Eye, Image as ImageIcon, Layers } from 'lucide-react';
import {
  FAILURE_CASE_CATEGORIES,
  FailureCaseCategory,
  FailureCaseRecord,
} from '../../types/researcher';
import { ResearchEmptyState } from './ResearchEmptyState';

interface FailureCaseIntelligencePanelProps {
  failureCases: FailureCaseRecord[];
  onLaunchExperiment: () => void;
}

export function FailureCaseIntelligencePanel({
  failureCases,
  onLaunchExperiment,
}: FailureCaseIntelligencePanelProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    FailureCaseCategory | 'ALL'
  >('ALL');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);

  const filteredCases =
    selectedCategory === 'ALL'
      ? failureCases
      : failureCases.filter(
          (fc) =>
            fc.category.toUpperCase().replace(/[\s-]+/g, '_') ===
            selectedCategory
        );

  const activeCase =
    filteredCases.find((fc) => fc.id === selectedCaseId) ??
    filteredCases[0] ??
    null;

  return (
    <div className="space-y-6">
      {/* Category Selector */}
      <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-mono text-[#FF5C67]">
              Signature Research Module · Error Mode Taxonomy
            </p>
            <h2 className="text-lg font-semibold text-[#F4F7FA]">
              Failure Case Intelligence
            </h2>
          </div>
          <span className="text-xs font-mono text-[#9BAAB7] tabular-nums">
            {filteredCases.length} case(s) in selection
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('ALL');
              setSelectedCaseId(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              selectedCategory === 'ALL'
                ? 'bg-[#00C8E8] text-[#071421] font-semibold'
                : 'bg-[#071421] text-[#9BAAB7] hover:text-[#F4F7FA] border border-[#F4F7FA]/10'
            }`}
          >
            All Categories
          </button>
          {FAILURE_CASE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setSelectedCaseId(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#FF5C67] text-[#071421] font-semibold'
                    : 'bg-[#071421] text-[#9BAAB7] hover:text-[#F4F7FA] border border-[#F4F7FA]/10'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {filteredCases.length === 0 ? (
        <ResearchEmptyState
          contextTitle="Failure Case Intelligence"
          detail="False positives, false negatives, missed fractures, localisation discrepancies, anatomical misclassifications, model disagreements, poor image quality, and OOD error cases populate strictly from completed backend audits."
          onLaunchExperiment={onLaunchExperiment}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Case List */}
          <div className="lg:col-span-4 space-y-2.5">
            {filteredCases.map((fc) => {
              const isSelected = activeCase?.id === fc.id;
              return (
                <button
                  key={fc.id}
                  type="button"
                  onClick={() => setSelectedCaseId(fc.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer space-y-1.5 ${
                    isSelected
                      ? 'bg-[#102334] border-[#FF5C67]/50'
                      : 'bg-[#0B1928] border-[#F4F7FA]/10 hover:bg-[#102334]/65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-[#FF5C67]">{fc.category}</span>
                    <span className="text-[#9BAAB7] tabular-nums">{fc.id}</span>
                  </div>
                  <p className="text-sm font-semibold text-[#F4F7FA]">
                    {fc.anatomicalRegion}
                  </p>
                  <p className="text-xs text-[#9BAAB7] line-clamp-2">
                    {fc.summary}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Case Inspector: Ground Truth vs AI Prediction + Explanation */}
          {activeCase && (
            <div className="lg:col-span-8 bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F4F7FA]/10">
                <div>
                  <p className="text-xs font-mono text-[#FF5C67]">
                    {activeCase.category} · Experiment {activeCase.experimentId}
                  </p>
                  <h3 className="text-lg font-semibold text-[#F4F7FA]">
                    {activeCase.anatomicalRegion} ({activeCase.id})
                  </h3>
                </div>
                <AlertOctagon className="w-5 h-5 text-[#FF5C67]" />
              </div>

              {/* Ground Truth vs AI Prediction Distinction */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#071421] border border-[#19B9A5]/35 rounded-xl p-4 space-y-1.5">
                  <p className="text-[11px] font-mono text-[#19B9A5]">
                    Ground-Truth Reference Annotation
                  </p>
                  <p className="text-sm font-semibold text-[#F4F7FA]">
                    {activeCase.groundTruthLabel || 'Not Available'}
                  </p>
                </div>
                <div className="bg-[#071421] border border-[#F3B64C]/35 rounded-xl p-4 space-y-1.5">
                  <p className="text-[11px] font-mono text-[#F3B64C]">
                    AI Model Prediction (Unverified Hypothesis)
                  </p>
                  <p className="text-sm font-semibold text-[#F4F7FA]">
                    {activeCase.predictedLabel || 'Not Available'}
                  </p>
                </div>
              </div>

              {/* Visual Inspection Panels */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#040B13] border border-[#F4F7FA]/12 rounded-xl overflow-hidden">
                  <div className="px-3.5 py-2 bg-[#0B1B2B] border-b border-[#F4F7FA]/10 flex items-center gap-2 text-xs font-mono text-[#F4F7FA]">
                    <ImageIcon className="w-3.5 h-3.5 text-[#00C8E8]" />
                    <span>Original Radiograph &amp; Annotations</span>
                  </div>
                  <div className="aspect-[4/3] relative flex items-center justify-center p-3">
                    {activeCase.originalImageUrl ? (
                      <>
                        <img
                          src={activeCase.originalImageUrl}
                          alt={`Failure case ${activeCase.id} original radiograph`}
                          referrerPolicy="no-referrer"
                          className="max-w-full max-h-full object-contain"
                        />
                        <svg
                          viewBox="0 0 100 100"
                          preserveAspectRatio="none"
                          className="absolute inset-0 w-full h-full pointer-events-none"
                        >
                          {activeCase.groundTruthBoxes?.map((b, idx) => (
                            <rect
                              key={`gt-${idx}`}
                              x={b.x}
                              y={b.y}
                              width={b.width}
                              height={b.height}
                              fill="none"
                              stroke="#19B9A5"
                              strokeWidth="0.8"
                            />
                          ))}
                          {activeCase.predictedBoxes?.map((b, idx) => (
                            <rect
                              key={`pred-${idx}`}
                              x={b.x}
                              y={b.y}
                              width={b.width}
                              height={b.height}
                              fill="none"
                              stroke="#FF5C67"
                              strokeDasharray="2 1.5"
                              strokeWidth="0.8"
                            />
                          ))}
                        </svg>
                      </>
                    ) : (
                      <p className="text-xs text-[#9BAAB7]">
                        Radiograph asset not attached
                      </p>
                    )}
                  </div>
                </div>

                <div className="bg-[#040B13] border border-[#F4F7FA]/12 rounded-xl overflow-hidden">
                  <div className="px-3.5 py-2 bg-[#0B1B2B] border-b border-[#F4F7FA]/10 flex items-center gap-2 text-xs font-mono text-[#F4F7FA]">
                    <Eye className="w-3.5 h-3.5 text-[#F3B64C]" />
                    <span>Explanation Attribution (Not Segmentation)</span>
                  </div>
                  <div className="aspect-[4/3] flex items-center justify-center p-3">
                    {activeCase.explanationImageUrl ? (
                      <img
                        src={activeCase.explanationImageUrl}
                        alt={`Failure case ${activeCase.id} explanation overlay`}
                        referrerPolicy="no-referrer"
                        className="max-w-full max-h-full object-contain"
                      />
                    ) : (
                      <p className="text-xs text-[#9BAAB7]">
                        Explanation overlay not available
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-[#071421] border border-[#F4F7FA]/10 rounded-xl p-4 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-[#00C8E8] font-mono">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Error Analysis Summary</span>
                </div>
                <p className="text-[#F4F7FA]/90 leading-relaxed">
                  {activeCase.summary}
                </p>
                {(activeCase.explanationNote || activeCase.disagreementNote) && (
                  <p className="text-[#9BAAB7] leading-relaxed">
                    {activeCase.explanationNote || activeCase.disagreementNote}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
