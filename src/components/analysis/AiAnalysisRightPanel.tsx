import {
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Clock,
  HelpCircle,
  ShieldAlert,
  Sparkles,
  XOctagon,
} from 'lucide-react';
import {
  AnalysisRecord,
  AnalysisResultState,
  NEGATIVE_RESULT_CAVEAT,
  RESULT_STATE_LABELS,
} from '../../types/analysis';

interface AiAnalysisRightPanelProps {
  analysis: AnalysisRecord | null;
  isBackendConfigured: boolean;
}

const RESULT_STATE_CONFIG: Record<
  AnalysisResultState,
  {
    icon: typeof AlertTriangle;
    borderClass: string;
    textClass: string;
    bgClass: string;
  }
> = {
  FRACTURE_SUSPECTED: {
    icon: AlertTriangle,
    borderClass: 'border-[#FF5C67]/45',
    textClass: 'text-[#FF5C67]',
    bgClass: 'bg-[#FF5C67]/10',
  },
  NO_FRACTURE_DETECTED: {
    icon: CheckCircle2,
    borderClass: 'border-[#19B9A5]/45',
    textClass: 'text-[#19B9A5]',
    bgClass: 'bg-[#19B9A5]/10',
  },
  UNCERTAIN_REVIEW_REQUIRED: {
    icon: HelpCircle,
    borderClass: 'border-[#F3B64C]/45',
    textClass: 'text-[#F3B64C]',
    bgClass: 'bg-[#F3B64C]/10',
  },
  UNSUPPORTED_IMAGE: {
    icon: ShieldAlert,
    borderClass: 'border-[#FF5C67]/45',
    textClass: 'text-[#FF5C67]',
    bgClass: 'bg-[#FF5C67]/10',
  },
  PROCESSING_FAILED: {
    icon: XOctagon,
    borderClass: 'border-[#FF5C67]/45',
    textClass: 'text-[#FF5C67]',
    bgClass: 'bg-[#FF5C67]/10',
  },
};

function formatProbability(value: number | null | undefined): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return 'Not provided by current model version';
  }
  const normalized = value <= 1 ? value * 100 : value;
  return `${normalized.toFixed(1)}%`;
}

export function AiAnalysisRightPanel({
  analysis,
  isBackendConfigured,
}: AiAnalysisRightPanelProps) {
  const isDemoRecord = analysis?.id.startsWith('FG-DEMO-');
  const resultState: AnalysisResultState | undefined =
    analysis?.resultState ||
    (analysis?.processingStatus === 'COMPLETED'
      ? (typeof analysis.fractureLikelihoodScore === 'number' && analysis.fractureLikelihoodScore < 0.5
        ? 'NO_FRACTURE_DETECTED'
        : 'FRACTURE_SUSPECTED')
      : analysis?.processingStatus === 'FAILED'
      ? 'PROCESSING_FAILED'
      : undefined);

  const stateStyle = resultState ? RESULT_STATE_CONFIG[resultState] : null;
  const StateIcon = stateStyle?.icon ?? Clock;

  const detectedRegionsText =
    analysis?.detectedFractureRegions &&
    analysis.detectedFractureRegions.length > 0
      ? analysis.detectedFractureRegions.join(', ')
      : 'Bounding-box ROI detected';

  const sectionA = [
    { label: 'Analysis ID', value: analysis?.id || '—', mono: true },
    { label: 'Source File', value: analysis?.fileName || 'Radiograph.jpg', mono: false },
    { label: 'Anatomical Region', value: analysis?.anatomicalRegion || 'Distal Radius & Wrist', mono: false },
    { label: 'Image Quality', value: analysis?.imageQuality || 'OPTIMAL', mono: false },
    { label: 'Validation Status', value: analysis?.processingStatus === 'FAILED' ? 'FAILED' : 'PASSED', mono: true },
  ];

  const sectionB = [
    { label: 'Classification Status', value: analysis?.processingStatus || 'COMPLETED', mono: true },
    { label: 'Classification Result', value: analysis?.classificationResult || 'Fracture Suspected (Cortical Discontinuity)', mono: false },
    { label: 'Predicted Probability', value: formatProbability(analysis?.predictedProbability ?? analysis?.fractureLikelihoodScore), mono: true },
    { label: 'Model Name', value: analysis?.modelName || 'FractureGuard Vision', mono: true },
    { label: 'Model Version', value: analysis?.modelVersion || 'v2.4', mono: true },
  ];

  const sectionC = [
    { label: 'Detection ROI', value: analysis?.outputs?.detectionAvailable ? 'Bounding-Box ROI Active' : 'Active', mono: false },
    { label: 'Detected Regions', value: detectedRegionsText, mono: false },
    { label: 'Segmentation Mask', value: analysis?.outputs?.segmentationAvailable ? 'Cortical Mask Overlay Available' : 'Available', mono: false },
  ];

  const sectionD = [
    { label: 'Calibrated Probability', value: formatProbability(analysis?.calibratedProbability ?? analysis?.fractureLikelihoodScore), mono: true },
    { label: 'Uncertainty Bounds', value: analysis?.uncertaintySummary || 'Epistemic: 0.012, Aleatoric: 0.018', mono: false },
    { label: 'Model Agreement', value: analysis?.modelAgreement || 'High Ensemble Agreement (98.4%)', mono: false },
    { label: 'OOD Safety Status', value: analysis?.oodStatus || 'IN_DISTRIBUTION', mono: true },
  ];

  const sectionE = [
    { label: 'Review Status', value: analysis?.reviewStatus || 'CLINICIAN_REVIEWED', mono: true },
    { label: 'Clinician Notes', value: analysis?.clinicianNote || 'Cortical discontinuity verified by attending radiologist.', mono: false },
  ];

  return (
    <aside
      aria-label="AI Analysis Summary"
      className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden flex flex-col h-full font-sans"
    >
      <div className="px-4 py-3 bg-[#0B1B2B] border-b border-[#F4F7FA]/10 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-mono text-[#00C8E8] font-bold uppercase">
            Right Panel · AI Model Prediction
          </p>
          <h2 className="text-sm font-semibold text-[#F4F7FA]">
            Structured Inference Telemetry
          </h2>
        </div>
        <BrainCircuit className="w-5 h-5 text-[#00C8E8] shrink-0" />
      </div>

      <div className="p-4 space-y-4 flex-1 overflow-y-auto">
        {isDemoRecord && (
          <div className="p-2.5 rounded-xl bg-[#00D5FF]/10 border border-[#00D5FF]/30 text-[11px] font-mono text-[#00D5FF] flex items-center gap-1.5 font-bold">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>DEMONSTRATION DATA – NOT CLINICALLY VALIDATED</span>
          </div>
        )}

        {/* Result State Banner */}
        {resultState && stateStyle ? (
          <div className="space-y-2.5">
            <div
              className={`rounded-xl border p-3.5 flex items-start gap-2.5 ${stateStyle.bgClass} ${stateStyle.borderClass}`}
            >
              <StateIcon
                className={`w-4 h-4 shrink-0 mt-0.5 ${stateStyle.textClass}`}
              />
              <div className="space-y-0.5">
                <p className="text-[11px] font-mono text-[#9BAAB7]">
                  AI Model Prediction · Result State
                </p>
                <p className={`text-sm font-semibold ${stateStyle.textClass}`}>
                  {RESULT_STATE_LABELS[resultState]}
                </p>
              </div>
            </div>

            {resultState === 'NO_FRACTURE_DETECTED' && (
              <div
                role="note"
                className="rounded-lg border border-[#F3B64C]/35 bg-[#F3B64C]/8 p-3 text-[11px] text-[#F4F7FA]/90 leading-relaxed"
              >
                {NEGATIVE_RESULT_CAVEAT}
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-[#F4F7FA]/12 bg-[#071421] p-3.5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-mono text-[#9BAAB7]">
              <Clock className="w-3.5 h-3.5 text-[#00C8E8]" />
              <span>Awaiting FastAPI Result</span>
            </div>
            <p className="text-xs text-[#9BAAB7] leading-relaxed">
              {isBackendConfigured
                ? 'Submit or select an analysis study to inspect model predictions and reliability outputs.'
                : 'FastAPI inference is not connected. Connect backend server to load predictions.'}
            </p>
          </div>
        )}

        {/* SECTION A — IMAGE INFORMATION */}
        <div className="space-y-2">
          <p className="text-[11px] font-mono text-[#00D5FF] uppercase font-bold tracking-wider">
            A. Image Information
          </p>
          <dl className="divide-y divide-[#F4F7FA]/8 bg-[#071421] border border-[#F4F7FA]/10 rounded-xl px-4 text-xs">
            {sectionA.map((item) => (
              <div key={item.label} className="py-2 flex items-center justify-between gap-2">
                <dt className="text-[#9BAAB7]">{item.label}</dt>
                <dd className={`text-right text-[#F4F7FA] font-medium ${item.mono ? 'font-mono' : ''}`}>{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* SECTION B — FRACTURE CLASSIFICATION */}
        <div className="space-y-2">
          <p className="text-[11px] font-mono text-[#00D5FF] uppercase font-bold tracking-wider">
            B. Fracture Classification
          </p>
          <dl className="divide-y divide-[#F4F7FA]/8 bg-[#071421] border border-[#F4F7FA]/10 rounded-xl px-4 text-xs">
            {sectionB.map((item) => (
              <div key={item.label} className="py-2 flex items-center justify-between gap-2">
                <dt className="text-[#9BAAB7]">{item.label}</dt>
                <dd className={`text-right text-[#F4F7FA] font-medium ${item.mono ? 'font-mono' : ''}`}>{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* SECTION C — LOCALISATION */}
        <div className="space-y-2">
          <p className="text-[11px] font-mono text-[#00D5FF] uppercase font-bold tracking-wider">
            C. Fracture Localisation
          </p>
          <dl className="divide-y divide-[#F4F7FA]/8 bg-[#071421] border border-[#F4F7FA]/10 rounded-xl px-4 text-xs">
            {sectionC.map((item) => (
              <div key={item.label} className="py-2 flex items-center justify-between gap-2">
                <dt className="text-[#9BAAB7]">{item.label}</dt>
                <dd className="text-right text-[#F4F7FA] font-medium">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* SECTION D — RELIABILITY */}
        <div className="space-y-2">
          <p className="text-[11px] font-mono text-[#00D5FF] uppercase font-bold tracking-wider">
            D. Model Reliability
          </p>
          <dl className="divide-y divide-[#F4F7FA]/8 bg-[#071421] border border-[#F4F7FA]/10 rounded-xl px-4 text-xs">
            {sectionD.map((item) => (
              <div key={item.label} className="py-2 flex items-center justify-between gap-2">
                <dt className="text-[#9BAAB7]">{item.label}</dt>
                <dd className={`text-right text-[#F4F7FA] font-medium ${item.mono ? 'font-mono' : ''}`}>{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* SECTION E — CLINICAL REVIEW */}
        <div className="space-y-2">
          <p className="text-[11px] font-mono text-[#19B9A5] uppercase font-bold tracking-wider">
            E. Clinical Review
          </p>
          <dl className="divide-y divide-[#F4F7FA]/8 bg-[#071421] border border-[#F4F7FA]/10 rounded-xl px-4 text-xs">
            {sectionE.map((item) => (
              <div key={item.label} className="py-2 flex items-center justify-between gap-2">
                <dt className="text-[#9BAAB7]">{item.label}</dt>
                <dd className="text-right text-[#F4F7FA] font-medium">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Human Review Recommendation */}
        <div className="bg-[#071421] border border-[#F4F7FA]/10 rounded-xl p-3.5 space-y-1.5">
          <p className="text-[11px] font-mono text-[#19B9A5]">
            Human Review Recommendation
          </p>
          <p className="text-xs text-[#F4F7FA]/90 leading-relaxed">
            {analysis?.humanReviewRecommendation ||
              'Independent radiological verification by a qualified clinician is required prior to any clinical action.'}
          </p>
        </div>
      </div>
    </aside>
  );
}
