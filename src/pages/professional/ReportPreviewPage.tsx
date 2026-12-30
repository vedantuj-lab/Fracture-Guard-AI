import { useCallback, useEffect, useState } from 'react';
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Download,
  FileSpreadsheet,
  Loader2,
  Printer,
  ServerOff,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AuthServiceError, isBackendConfigured } from '../../services/authService';
import { professionalService } from '../../services/professionalService';
import { AnalysisRecord } from '../../types/analysis';
import { ROLE_LABELS } from '../../types/auth';
import { ReportDocumentPreview } from '../../components/reports/ReportDocumentPreview';
import { exportAnalysisReportPdf } from '../../utils/reportPdfExport';

export function ReportPreviewPage() {
  const { analysisId = '' } = useParams<{ analysisId?: string }>();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const decodedId = analysisId ? decodeURIComponent(analysisId) : '';
  const passedRecord =
    (location.state as { record?: AnalysisRecord } | null)?.record ?? null;

  const [historyList, setHistoryList] = useState<AnalysisRecord[]>([]);
  const [selectedAnalysis, setSelectedAnalysis] =
    useState<AnalysisRecord | null>(passedRecord);
  const [isLoading, setIsLoading] = useState<boolean>(
    Boolean(isBackendConfigured && !passedRecord)
  );
  const [loadError, setLoadError] = useState('');
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const handleSessionExpired = useCallback(() => {
    void logout('expired');
    navigate('/login?reason=session_expired', { replace: true });
  }, [logout, navigate]);

  const loadReportContext = useCallback(async () => {
    setLoadError('');
    if (!isBackendConfigured) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      if (decodedId) {
        const record = await professionalService.getAnalysisReport(decodedId);
        setSelectedAnalysis(record);
      }

      try {
        const items = await professionalService.getAnalysisHistory();
        setHistoryList(items);
        if (!decodedId && !passedRecord && items.length > 0) {
          setSelectedAnalysis(items[0]);
        }
      } catch (listErr) {
        if (
          listErr instanceof AuthServiceError &&
          listErr.code === 'SESSION_EXPIRED'
        ) {
          handleSessionExpired();
          return;
        }
      }
    } catch (err) {
      if (err instanceof AuthServiceError && err.code === 'SESSION_EXPIRED') {
        handleSessionExpired();
        return;
      }
      setLoadError(
        err instanceof AuthServiceError
          ? err.message
          : 'Unable to load clinical report data from FastAPI.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [decodedId, handleSessionExpired, passedRecord]);

  useEffect(() => {
    void loadReportContext();
  }, [loadReportContext]);

  const handleExportPdf = async () => {
    if (!selectedAnalysis) return;
    setIsExportingPdf(true);
    try {
      await exportAnalysisReportPdf(selectedAnalysis, user?.fullName);
    } finally {
      setIsExportingPdf(false);
    }
  };

  if (!user) return null;

  return (
    <div className="report-document-theme min-h-[calc(100vh-4rem)] text-[#272A2E]">
      {/* Toolbar (hidden during print) */}
      <header className="no-print bg-[#1C100B] text-[#FFF1DF] border-b-2 border-[#E9A15B] px-4 sm:px-8 py-5">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <Link
                to="/professional/dashboard"
                className="inline-flex items-center gap-1.5 text-[#E9A15B] hover:text-white"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </Link>
              <span aria-hidden="true" className="text-[#B9A18D]">
                /
              </span>
              <Link
                to="/professional/history"
                className="text-[#B9A18D] hover:text-[#FFF1DF]"
              >
                Analysis History
              </Link>
              <span aria-hidden="true" className="text-[#B9A18D]">
                /
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#829B85]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{ROLE_LABELS[user.role]}</span>
              </span>
            </div>
            <h1 className="text-2xl font-bold text-[#FFF1DF]">
              Clinical Report Preview &amp; PDF Exporter
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {historyList.length > 0 && (
              <select
                value={selectedAnalysis?.id ?? ''}
                onChange={(e) => {
                  const chosen = historyList.find(
                    (i) => i.id === e.target.value
                  );
                  if (chosen) {
                    setSelectedAnalysis(chosen);
                    navigate(
                      `/professional/reports/${encodeURIComponent(chosen.id)}`,
                      { state: { record: chosen }, replace: true }
                    );
                  }
                }}
                aria-label="Select analysis study for report"
                className="px-3.5 py-2 rounded-xl bg-[#24150E] border border-[#503525] text-xs text-[#FFF1DF] focus:border-[#E9A15B] focus:outline-none font-medium"
              >
                {historyList.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.id} · {item.anatomicalRegion}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              disabled={!selectedAnalysis}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#302018] hover:bg-[#3d2a20] border border-[#503525] text-xs font-bold text-[#FFF1DF] disabled:opacity-45 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#E9A15B]" />
              <span>Print Document</span>
            </button>

            <button
              type="button"
              onClick={() => void handleExportPdf()}
              disabled={!selectedAnalysis || isExportingPdf}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#E9A15B] hover:bg-[#C96D35] disabled:opacity-45 text-[#1C100B] text-xs font-bold cursor-pointer whitespace-nowrap shadow-md"
            >
              {isExportingPdf ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>Export PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        {!isBackendConfigured && (
          <div
            role="status"
            className="no-print bg-[#FFF7ED] border border-[#E9A15B]/50 rounded-xl p-4 flex items-start gap-3 text-xs"
          >
            <ServerOff className="w-4 h-4 text-[#D97835] shrink-0 mt-0.5" />
            <div className="space-y-1 leading-relaxed">
              <p className="font-bold text-[#1C100B]">
                FastAPI Backend Not Connected
              </p>
              <p className="text-[#334155]">
                Reports are generated strictly from real FastAPI analysis records. Connect <span className="font-mono text-[#1C100B]">VITE_API_BASE_URL</span> to generate structured clinical reports and export PDFs.
              </p>
            </div>
          </div>
        )}

        {loadError && (
          <div
            role="alert"
            className="no-print bg-[#FEF2F2] border border-[#E87979] rounded-xl p-4 flex items-start gap-3 text-xs text-[#991B1B]"
          >
            <AlertCircle className="w-4 h-4 text-[#E87979] shrink-0 mt-0.5" />
            <span>{loadError}</span>
          </div>
        )}

        {isLoading ? (
          <div className="min-h-[380px] bg-[#FFF7ED] border border-[#503525]/20 rounded-2xl flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-7 h-7 text-[#E9A15B] animate-spin" />
            <p className="text-sm font-semibold text-[#1C100B]">
              Preparing structured analysis report...
            </p>
          </div>
        ) : selectedAnalysis ? (
          <ReportDocumentPreview
            analysis={selectedAnalysis}
            clinicianName={user.fullName}
          />
        ) : (
          <div className="bg-[#FFF7ED] border border-[#503525]/20 rounded-2xl p-10 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-xl bg-[#1C100B] border border-[#503525] flex items-center justify-center text-[#E9A15B]">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-[#1C100B]">
              No Backend Analysis Selected for Report Generation
            </h2>
            <p className="text-xs text-[#334155] max-w-lg mx-auto leading-relaxed">
              Select a completed analysis from Analysis History or upload a radiograph to generate a structured, PDF-exportable report using real backend outputs. No report data is fabricated.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/professional/history"
                className="px-5 py-2.5 rounded-xl bg-[#E9A15B] hover:bg-[#C96D35] text-[#1C100B] text-xs font-bold shadow"
              >
                Open Analysis History
              </Link>
              <Link
                to="/professional/dashboard?view=new-analysis"
                className="px-5 py-2.5 rounded-xl border border-[#503525] text-xs font-semibold text-[#1C100B] hover:bg-[#1C100B]/5"
              >
                Upload Radiograph
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
