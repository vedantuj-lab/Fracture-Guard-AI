import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  PlusCircle,
  RefreshCw,
  ServerOff,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AuthServiceError, isBackendConfigured } from '../../services/authService';
import { professionalService } from '../../services/professionalService';
import { AnalysisRecord } from '../../types/analysis';
import { ROLE_LABELS } from '../../types/auth';
import { AnalysisHistoryTable } from '../../components/professional/AnalysisHistoryTable';

export function AnalysisHistoryPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [analyses, setAnalyses] = useState<AnalysisRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(isBackendConfigured);
  const [fetchError, setFetchError] = useState('');

  const handleSessionExpired = useCallback(() => {
    void logout('expired');
    navigate('/login?reason=session_expired', { replace: true });
  }, [logout, navigate]);

  const loadHistory = useCallback(async () => {
    setFetchError('');
    if (!isBackendConfigured) {
      setAnalyses([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const items = await professionalService.getAnalysisHistory();
      setAnalyses(items);
    } catch (err) {
      if (err instanceof AuthServiceError && err.code === 'SESSION_EXPIRED') {
        handleSessionExpired();
        return;
      }
      if (err instanceof AuthServiceError && err.status === 404) {
        try {
          const dashboard = await professionalService.getDashboardData();
          setAnalyses(dashboard.recentAnalyses);
          return;
        } catch (fallbackErr) {
          if (
            fallbackErr instanceof AuthServiceError &&
            fallbackErr.code === 'SESSION_EXPIRED'
          ) {
            handleSessionExpired();
            return;
          }
        }
      }
      setFetchError(
        err instanceof AuthServiceError
          ? err.message
          : 'Unable to load analysis history from FastAPI backend.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [handleSessionExpired]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  if (!user) return null;

  return (
    <div className="history-records-theme min-h-[calc(100vh-4rem)] text-[#F4F0FA]">
      <header className="bg-[#1A1630] border-b border-[#8875C7]/30 px-4 sm:px-8 py-5">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <Link
                to="/professional/dashboard"
                className="inline-flex items-center gap-1.5 text-[#D5C9F1] hover:text-white"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </Link>
              <span aria-hidden="true" className="text-[#8875C7]">
                /
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#8875C7]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{ROLE_LABELS[user.role]}</span>
              </span>
            </div>
            <h1 className="text-2xl font-bold text-[#F4F0FA]">
              Analysis History &amp; Records
            </h1>
            <p className="text-sm text-[#D5C9F1]/80">
              Search submitted radiographs by Analysis ID, date, anatomical region, or processing status.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void loadHistory()}
              disabled={isLoading || !isBackendConfigured}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2D284B] hover:bg-[#37315B] border border-[#8875C7]/40 text-xs font-medium text-[#F4F0FA] disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#D5C9F1] ${
                  isLoading ? 'animate-spin' : ''
                }`}
              />
              <span>Refresh</span>
            </button>
            <Link
              to="/professional/dashboard?view=new-analysis"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8875C7] hover:bg-[#9987DA] text-white text-xs font-bold transition-colors whitespace-nowrap shadow-lg"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Analysis</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        {!isBackendConfigured && (
          <div
            role="status"
            className="bg-[#2D284B] border border-[#8875C7]/50 rounded-xl p-4 flex items-start gap-3 text-xs"
          >
            <ServerOff className="w-4 h-4 text-[#D5C9F1] shrink-0 mt-0.5" />
            <div className="space-y-1 leading-relaxed">
              <p className="font-semibold text-[#F4F0FA]">
                FastAPI Backend Not Connected
              </p>
              <p className="text-[#D5C9F1]/80">
                Set <span className="font-mono text-[#F4F0FA]">VITE_API_BASE_URL</span> to load persisted analysis history from FastAPI.
              </p>
            </div>
          </div>
        )}

        {fetchError && (
          <div
            role="alert"
            className="bg-[#E87979]/10 border border-[#E87979]/40 rounded-xl p-4 flex items-start gap-3 text-xs text-[#F4F0FA]"
          >
            <AlertCircle className="w-4 h-4 text-[#E87979] shrink-0 mt-0.5" />
            <span>{fetchError}</span>
          </div>
        )}

        <AnalysisHistoryTable
          analyses={analyses}
          isLoading={isLoading}
          isBackendConfigured={isBackendConfigured}
          onViewDetails={(record) =>
            navigate(
              `/professional/analyses/${encodeURIComponent(record.id)}`,
              { state: { record } }
            )
          }
          onOpenReport={(record) =>
            navigate(
              `/professional/reports/${encodeURIComponent(record.id)}`,
              { state: { record } }
            )
          }
          onStartUpload={() => navigate('/professional/dashboard?view=new-analysis')}
        />
      </div>
    </div>
  );
}
