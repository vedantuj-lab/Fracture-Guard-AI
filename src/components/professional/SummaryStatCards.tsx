import { AlertTriangle, CheckCircle2, Clock, Layers } from 'lucide-react';
import { DashboardSummary } from '../../types/analysis';

interface SummaryStatCardsProps {
  summary: DashboardSummary;
  isLoading: boolean;
  isBackendConfigured: boolean;
}

export function SummaryStatCards({
  summary,
  isLoading,
  isBackendConfigured,
}: SummaryStatCardsProps) {
  const cards = [
    {
      label: 'Total Analyses',
      value: summary.totalAnalyses,
      icon: Layers,
      accent: 'text-[#F2A65A]',
      bgAccent: 'bg-[#F2A65A]/15',
      caption: isBackendConfigured
        ? 'Submitted radiograph studies'
        : 'FastAPI Backend Connected',
    },
    {
      label: 'Awaiting Review',
      value: summary.awaitingReview,
      icon: Clock,
      accent: 'text-[#E8B45B]',
      bgAccent: 'bg-[#E8B45B]/15',
      caption: isBackendConfigured
        ? 'Pending clinician sign-off'
        : 'FastAPI Backend Connected',
    },
    {
      label: 'Completed Analyses',
      value: summary.completedAnalyses,
      icon: CheckCircle2,
      accent: 'text-[#45B88A]',
      bgAccent: 'bg-[#45B88A]/15',
      caption: isBackendConfigured
        ? 'Processed & verified'
        : 'FastAPI Backend Connected',
    },
    {
      label: 'Processing Issues',
      value: summary.processingIssues,
      icon: AlertTriangle,
      accent: 'text-[#E87979]',
      bgAccent: 'bg-[#E87979]/15',
      caption: isBackendConfigured
        ? 'Flagged or OOD scans'
        : 'FastAPI Backend Connected',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-[#24150E] border border-[#503525] rounded-2xl p-5 flex flex-col justify-between gap-3 shadow-xl hover:border-[#F2A65A]/40 transition-all"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-[#FFF0DF]/80">
              {card.label}
            </span>
            <div className={`p-2.5 rounded-xl ${card.bgAccent} ${card.accent}`}>
              <card.icon className="w-4 h-4 shrink-0" />
            </div>
          </div>

          {isLoading ? (
            <div className="h-9 w-20 rounded bg-[#170D08] animate-pulse" />
          ) : (
            <p className="font-mono tabular-nums text-3xl font-black text-[#FFF0DF]">
              {card.value}
            </p>
          )}

          <p className="text-[11px] font-mono text-[#B9A18D]">{card.caption}</p>
        </div>
      ))}
    </div>
  );
}
