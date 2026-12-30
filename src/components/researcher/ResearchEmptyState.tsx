import { FlaskConical } from 'lucide-react';

interface ResearchEmptyStateProps {
  contextTitle?: string;
  detail?: string;
  onLaunchExperiment?: () => void;
}

export function ResearchEmptyState({
  contextTitle,
  detail,
  onLaunchExperiment,
}: ResearchEmptyStateProps) {
  return (
    <div className="bg-[#071421] border border-[#F4F7FA]/10 rounded-xl px-6 py-10 text-center space-y-3">
      <div className="w-10 h-10 mx-auto rounded-lg bg-[#102334] border border-[#F4F7FA]/12 flex items-center justify-center text-[#00C8E8]">
        <FlaskConical className="w-5 h-5" />
      </div>
      {contextTitle && (
        <p className="text-xs font-mono text-[#00C8E8]">{contextTitle}</p>
      )}
      <h3 className="text-base font-semibold text-[#F4F7FA]">
        Not Available &mdash; No Completed Experiment.
      </h3>
      {detail && (
        <p className="text-xs text-[#9BAAB7] max-w-md mx-auto leading-relaxed">
          {detail}
        </p>
      )}
      {onLaunchExperiment && (
        <div className="pt-1">
          <button
            type="button"
            onClick={onLaunchExperiment}
            className="px-4 py-2 rounded-lg bg-[#102334] hover:bg-[#142B40] border border-[#00C8E8]/35 text-xs font-semibold text-[#00C8E8] transition-colors cursor-pointer"
          >
            Open Model Laboratory
          </button>
        </div>
      )}
    </div>
  );
}
