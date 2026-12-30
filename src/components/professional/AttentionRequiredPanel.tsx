import { AlertTriangle, Compass, EyeOff, ShieldAlert, XOctagon } from 'lucide-react';
import {
  ANALYSIS_REASON_STYLES,
} from './attentionHelpers';
import {
  AnalysisRecord,
  ATTENTION_REASON_LABELS,
  AttentionReason,
} from '../../types/analysis';

interface AttentionRequiredPanelProps {
  cases: AnalysisRecord[];
  isLoading: boolean;
  isBackendConfigured: boolean;
  onViewDetails: (record: AnalysisRecord) => void;
}

const FLAG_CATEGORIES = [
  {
    key: 'HIGH_UNCERTAINTY',
    label: 'High uncertainty',
    description:
      'Elevated epistemic or aleatoric variance around cortical boundaries requiring specialist inspection.',
    icon: AlertTriangle,
    tone: 'text-[#F3B64C]',
  },
  {
    key: 'UNSUPPORTED_ANATOMY',
    label: 'Unsupported anatomy',
    description:
      'Out-of-distribution projection, heavy orthopedic hardware, or non-supported skeletal region.',
    icon: Compass,
    tone: 'text-[#FF5C67]',
  },
  {
    key: 'POOR_IMAGE_QUALITY',
    label: 'Poor image quality',
    description:
      'Severe motion blur, low beam contrast, or cast obstruction degrading bone margin visibility.',
    icon: EyeOff,
    tone: 'text-[#F3B64C]',
  },
  {
    key: 'PROCESSING_FAILURE',
    label: 'Processing failure',
    description:
      'Pipeline decoding or preprocessing exception preventing reliable model evaluation.',
    icon: XOctagon,
    tone: 'text-[#FF5C67]',
  },
] as const;

export function AttentionRequiredPanel({
  cases,
  isLoading,
  isBackendConfigured,
  onViewDetails,
}: AttentionRequiredPanelProps) {
  return (
    <section className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden">
      <div className="px-6 py-4 bg-[#0B1B2B] border-b border-[#F4F7FA]/10 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-mono text-[#F3B64C]">
            Reliability &amp; Quality Triage
          </p>
          <h2 className="text-base font-semibold text-[#F4F7FA] mt-0.5">
            Attention Required
          </h2>
        </div>
        <ShieldAlert className="w-4 h-4 text-[#F3B64C] shrink-0" />
      </div>

      <div className="p-6 space-y-5">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-16 rounded-lg bg-[#071421]/70 animate-pulse"
              />
            ))}
          </div>
        ) : cases.length === 0 ? (
          <div className="space-y-4">
            <div className="bg-[#071421] border border-[#F4F7FA]/10 rounded-lg p-4">
              <p className="text-sm font-medium text-[#F4F7FA]">
                {isBackendConfigured
                  ? 'No Flagged Cases Requiring Attention'
                  : 'Automated Safety Triage Ready'}
              </p>
              <p className="text-xs text-[#9BAAB7] mt-1 leading-relaxed">
                {isBackendConfigured
                  ? 'All currently processed studies passed automated quality, anatomical, and calibration checks.'
                  : 'Once connected to the FastAPI backend, any study flagged by the reliability gates below will surface here automatically:'}
              </p>
            </div>

            <div className="space-y-2.5">
              {FLAG_CATEGORIES.map((flag) => (
                <div
                  key={flag.key}
                  className="flex items-start gap-3 p-3 rounded-lg bg-[#071421]/60 border border-[#F4F7FA]/8"
                >
                  <flag.icon className={`w-4 h-4 ${flag.tone} shrink-0 mt-0.5`} />
                  <div>
                    <p className="text-xs font-semibold text-[#F4F7FA]">
                      {flag.label}
                    </p>
                    <p className="text-xs text-[#9BAAB7] mt-0.5 leading-relaxed">
                      {flag.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {cases.map((item) => {
              const reasonKey = (item.attentionReason as AttentionReason) ?? 'HIGH_UNCERTAINTY';
              const toneClass = (ANALYSIS_REASON_STYLES as Record<string, string>)[reasonKey] ?? 'text-[#E8B45B]';
              const labelText = (ATTENTION_REASON_LABELS as Record<string, string>)[reasonKey] ?? String(reasonKey);
              return (
                <div
                  key={item.id}
                  className="bg-[#071421] border border-[#F4F7FA]/12 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`font-mono font-semibold ${toneClass}`}>
                        {labelText}
                      </span>
                      <span aria-hidden="true" className="text-[#9BAAB7]">
                        ·
                      </span>
                      <span className="font-mono text-[#00C8E8]">
                        {item.id}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-[#F4F7FA] truncate">
                      {item.anatomicalRegion} — {item.fileName}
                    </p>
                    {item.attentionNote && (
                      <p className="text-xs text-[#9BAAB7]">
                        {item.attentionNote}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onViewDetails(item)}
                    className="px-3 py-1.5 rounded-md border border-[#F4F7FA]/15 hover:border-[#00C8E8]/50 text-xs font-medium text-[#F4F7FA] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Inspect Case
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
