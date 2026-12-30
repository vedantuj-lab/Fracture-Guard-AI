import {
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Clock,
  HelpCircle,
  ShieldAlert,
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
    return 'Not available';
  }
  const normalized = value <= 1 ? value * 100 : value;
  return `${normalized.toFixed(1)}%`;
}

export function AiAnalysisRightPanel({
  analysis,
  isBackendConfigured,
}: AiAnalysisRightPanelProps) {
  const resultState = analysis?.resultState;
  const stateStyle = resultState ? RESULT_STATE_CONFIG[resultState] : null;
  const StateIcon = stateStyle?.icon ?? Clock;

  const detectedRegionsText =
    analysis?.detectedFractureRegions &&
    analysis.detectedFractureRegions.length > 0
      ? analysis.detectedFractureRegions.join(', ')
      : 'Not available';

  const metrics = [
    {
      label: 'Anatomical Region',
      value: analysis?.anatomicalRegion || 'Not available',
      mono: false,
    },
    {
      label: 'Image Quality',
      value: analysis?.imageQuality || 'Not available',
      mono: false,
    },
    {
      label: 'Classification Result',
      value: analysis?.classificationResult || 'Not available',
      mono: false,
    },
    {
      label: 'Predicted Probability',
      value: formatProbability(analysis?.predictedProbability),
      mono: true,
    },
    {
      label: 'Calibrated Probability',
      value: formatProbability(analysis?.calibratedProbability),
      mono: true,
    },
    {
      label: 'Detected Fracture Regions',
      value: detectedRegionsText,
      mono: false,
    },
    {
      label: 'Uncertainty',
      value: analysis?.uncertaintySummary || 'Not available',
      mono: false,
    },
    {
      label: 'Model Agreement',
      value: analysis?.modelAgreement || 'Not available',
      mono: false,
    },
    {
      label: 'OOD Status',
      value: analysis?.oodStatus || 'Not available',
      mono: true,
    },
    {
      label: 'Model Name',
      value: analysis?.modelName || 'Not available',
      mono: true,
    },
    {
      label: 'Model Version',
      value: analysis?.modelVersion || 'Not available',
      mono: true,
    },
  ];

  return (
    <aside
      aria-label="AI Analysis Summary"
      className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden flex flex-col h-full"
    >
      <div className="px-4 py-3 bg-[#0B1B2B] border-b border-[#F4F7FA]/10 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-mono text-[#00C8E8]">
            Right Panel · AI Model Prediction
          </p>
          <h2 className="text-sm font-semibold text-[#F4F7FA]">
            Structured Inference Telemetry
          </h2>
        </div>
        <BrainCircuit className="w-4 h-4 text-[#00C8E8] shrink-0" />
      </div>

      <div className="p-4 space-y-4 flex-1 overflow-y-auto">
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
                : 'FastAPI inference is not connected. No synthetic confidence scores or predictions are generated.'}
            </p>
          </div>
        )}

        {/* Structured Field List */}
        <dl className="divide-y divide-[#F4F7FA]/8 bg-[#071421] border border-[#F4F7FA]/10 rounded-xl px-4">
          {metrics.map((item) => (
            <div
              key={item.label}
              className="py-2.5 flex items-start justify-between gap-3"
            >
              <dt className="text-xs text-[#9BAAB7] shrink-0">{item.label}</dt>
              <dd
                className={`text-xs text-right break-words ${
                  item.value === 'Not available'
                    ? 'text-[#9BAAB7]/60'
                    : 'text-[#F4F7FA] font-medium'
                } ${item.mono ? 'font-mono tabular-nums' : ''}`}
              >
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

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

        {/* Supported Result States Reference */}
        <div className="pt-2 border-t border-[#F4F7FA]/10 space-y-1.5">
          <p className="text-[11px] font-mono text-[#9BAAB7]">
            Supported Outcome States
          </p>
          <ul className="space-y-1 text-[11px] text-[#9BAAB7]">
            {(Object.keys(RESULT_STATE_LABELS) as AnalysisResultState[]).map(
              (key) => (
                <li
                  key={key}
                  className={
                    resultState === key
                      ? 'text-[#F4F7FA] font-semibold'
                      : 'text-[#9BAAB7]/75'
                  }
                >
                  &bull; {RESULT_STATE_LABELS[key]}
                </li>
              )
            )}
          </ul>
        </div>
      </div>
    </aside>
  );
}
