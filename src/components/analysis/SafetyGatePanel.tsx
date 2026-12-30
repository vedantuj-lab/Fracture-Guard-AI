import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ShieldCheck,
  XOctagon,
} from 'lucide-react';
import {
  AnalysisRecord,
  SAFETY_GATE_OUTCOME_LABELS,
  SafetyGateCheck,
  SafetyGateCheckStatus,
  SafetyGateOutcome,
} from '../../types/analysis';

interface SafetyGatePanelProps {
  analysis: AnalysisRecord | null;
  isBackendConfigured: boolean;
}

const DEFAULT_GATE_CHECKS: Array<{
  key: SafetyGateCheck['key'];
  label: string;
}> = [
  { key: 'imageValidity', label: 'Image Validity' },
  { key: 'anatomicalCompatibility', label: 'Anatomical Compatibility' },
  { key: 'imageQuality', label: 'Image Quality' },
  { key: 'confidenceCalibration', label: 'Model Confidence & Calibration' },
  { key: 'modelDisagreement', label: 'Model Disagreement' },
  { key: 'oodStatus', label: 'Out-of-Distribution Status' },
];

const OUTCOME_STYLES: Record<
  SafetyGateOutcome,
  {
    border: string;
    bg: string;
    text: string;
    icon: typeof ShieldCheck;
  }
> = {
  ANALYSIS_AVAILABLE: {
    border: 'border-[#19B9A5]/45',
    bg: 'bg-[#19B9A5]/10',
    text: 'text-[#19B9A5]',
    icon: ShieldCheck,
  },
  UNCERTAIN: {
    border: 'border-[#F3B64C]/45',
    bg: 'bg-[#F3B64C]/10',
    text: 'text-[#F3B64C]',
    icon: AlertTriangle,
  },
  UNSUPPORTED_IMAGE: {
    border: 'border-[#FF5C67]/45',
    bg: 'bg-[#FF5C67]/10',
    text: 'text-[#FF5C67]',
    icon: ShieldAlert,
  },
  PROCESSING_FAILED: {
    border: 'border-[#FF5C67]/45',
    bg: 'bg-[#FF5C67]/10',
    text: 'text-[#FF5C67]',
    icon: XOctagon,
  },
};

function getCheckStyle(status: SafetyGateCheckStatus) {
  switch (status) {
    case 'PASSED':
      return {
        label: 'Passed',
        icon: CheckCircle2,
        textClass: 'text-[#19B9A5]',
        borderClass: 'border-[#19B9A5]/25',
      };
    case 'WARNING':
      return {
        label: 'Review Flag',
        icon: AlertTriangle,
        textClass: 'text-[#F3B64C]',
        borderClass: 'border-[#F3B64C]/35',
      };
    case 'FAILED':
      return {
        label: 'Blocked',
        icon: XOctagon,
        textClass: 'text-[#FF5C67]',
        borderClass: 'border-[#FF5C67]/35',
      };
    default:
      return {
        label: 'Not Available',
        icon: Clock,
        textClass: 'text-[#9BAAB7]',
        borderClass: 'border-[#F4F7FA]/10',
      };
  }
}

export function SafetyGatePanel({
  analysis,
  isBackendConfigured,
}: SafetyGatePanelProps) {
  const gate = analysis?.safetyGate;
  const outcome = gate?.outcome ?? null;
  const outcomeStyle = outcome ? OUTCOME_STYLES[outcome] : null;
  const OutcomeIcon = outcomeStyle?.icon ?? ShieldCheck;

  const checks: SafetyGateCheck[] = gate?.checks?.length
    ? gate.checks
    : DEFAULT_GATE_CHECKS.map((item) => ({
        key: item.key,
        label: item.label,
        status: 'NOT_AVAILABLE',
        detail: 'Not Available',
      }));

  return (
    <section
      aria-label="FractureGuard Safety Gate"
      className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden"
    >
      <div className="px-5 py-4 bg-[#0B1B2B] border-b border-[#F4F7FA]/10 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-0.5">
          <p className="text-[11px] font-mono text-[#00C8E8] tracking-wide">
            Signature Safeguard · Threshold-Gated Verification
          </p>
          <h2 className="text-base font-semibold text-[#F4F7FA]">
            FractureGuard Safety Gate
          </h2>
        </div>

        {outcome && outcomeStyle ? (
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border text-xs font-semibold ${outcomeStyle.bg} ${outcomeStyle.border} ${outcomeStyle.text}`}
          >
            <OutcomeIcon className="w-4 h-4 shrink-0" />
            <span>{SAFETY_GATE_OUTCOME_LABELS[outcome]}</span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-[#F4F7FA]/12 bg-[#071421] text-xs font-mono text-[#9BAAB7]">
            <Clock className="w-3.5 h-3.5 text-[#00C8E8]" />
            <span>
              {isBackendConfigured
                ? 'Awaiting Gate Telemetry'
                : 'Not Available — Backend Disconnected'}
            </span>
          </div>
        )}
      </div>

      <div className="p-5 space-y-4">
        {gate?.summary && (
          <p className="text-xs text-[#F4F7FA]/90 leading-relaxed">
            {gate.summary}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {checks.map((check) => {
            const style = getCheckStyle(check.status);
            const StatusIcon = style.icon;
            return (
              <div
                key={check.key}
                className={`bg-[#071421] border rounded-xl p-4 space-y-2 ${style.borderClass}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#F4F7FA]">
                    {check.label}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-mono ${style.textClass} shrink-0`}
                  >
                    <StatusIcon className="w-3.5 h-3.5" />
                    <span>{style.label}</span>
                  </span>
                </div>
                <p
                  className={`text-xs leading-relaxed ${
                    check.detail === 'Not Available'
                      ? 'text-[#9BAAB7]/65 font-mono'
                      : 'text-[#9BAAB7]'
                  }`}
                >
                  {check.detail}
                </p>
                {check.thresholdNote && (
                  <p className="text-[11px] font-mono text-[#00C8E8]/85">
                    Threshold: {check.thresholdNote}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-[11px] text-[#9BAAB7] pt-1 border-t border-[#F4F7FA]/8 leading-relaxed">
          Safety Gate outcomes reflect configured FastAPI model thresholds and do not replace independent clinical interpretation.
        </p>
      </div>
    </section>
  );
}
