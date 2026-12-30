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
  FileText,
  Loader2,
  Maximize2,
  RefreshCw,
  ServerOff,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AuthServiceError, isBackendConfigured } from '../../services/authService';
import { professionalService } from '../../services/professionalService';
import {
  AnalysisRecord,
  CLINICAL_REPORT_DISCLAIMER,
  PROCESSING_STATUS_LABELS,
  RESULT_STATE_LABELS,
} from '../../types/analysis';
import { ROLE_LABELS } from '../../types/auth';
import { VisualisationCenterPanel } from '../../components/analysis/VisualisationCenterPanel';
import { AiAnalysisRightPanel } from '../../components/analysis/AiAnalysisRightPanel';
import { SafetyGatePanel } from '../../components/analysis/SafetyGatePanel';
import { ReliabilityPassportCard } from '../../components/analysis/ReliabilityPassportCard';
import { AnalysisReportPanel } from '../../components/analysis/AnalysisReportPanel';
import { exportAnalysisReportPdf } from '../../utils/reportPdfExport';

export function AnalysisDetailsPage() {
  const { analysisId = '' } = useParams<{ analysisId: string }>();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const decodedId = decodeURIComponent(analysisId);
  const passedRecord =
    (location.state as { record?: AnalysisRecord } | null)?.record ?? null;

  const [analysis, setAnalysis] = useState<AnalysisRecord | null>(passedRecord);
  const [isLoading, setIsLoading] = useState<boolean>(
    Boolean(decodedId && isBackendConfigured && !passedRecord)
  );
  const [loadError, setLoadError] = useState('');
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const handleSessionExpired = useCallback(() => {
    void logout('expired');
    navigate('/login?reason=session_expired', { replace: true });
  }, [logout, navigate]);

  const fetchRecord = useCallback(async () => {
    if (!decodedId || !isBackendConfigured) return;
    setLoadError('');
    setIsLoading(true);
    try {
      const data = await professionalService.getAnalysisById(decodedId);
      setAnalysis(data);
    } catch (err) {
      if (err instanceof AuthServiceError && err.code === 'SESSION_EXPIRED') {
        handleSessionExpired();
        return;
      }
      setLoadError(
        err instanceof AuthServiceError
          ? err.message
          : 'Unable to retrieve analysis record from FastAPI backend.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [decodedId, handleSessionExpired]);

  useEffect(() => {
    void fetchRecord();
  }, [fetchRecord]);

  const handleExportPdf = async () => {
    if (!analysis) return;
    setIsExportingPdf(true);
    try {
      await exportAnalysisReportPdf(analysis, user?.fullName);
    } finally {
      setIsExportingPdf(false);
    }
  };

  if (!user) return null;

  const activeImageUrl =
    analysis?.outputs?.originalImageUrl || analysis?.imageUrl;

  return (
    <div className="bg-[#071421] min-h-[calc(100vh-4rem)]">
      {/* Header */}
      <header className="bg-[#091928] border-b border-[#F4F7FA]/10 px-4 sm:px-8 py-5">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <Link
                to="/professional/history"
                className="inline-flex items-center gap-1.5 text-[#00C8E8] hover:text-[#19B9A5]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Analysis History</span>
              </Link>
              <span aria-hidden="true" className="text-[#9BAAB7]">
                /
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#19B9A5]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{ROLE_LABELS[user.role]}</span>
              </span>
              {decodedId && (
                <>
                  <span aria-hidden="true" className="text-[#9BAAB7]">
                    ·
                  </span>
                  <span className="text-[#F4F7FA] tabular-nums">
                    {decodedId}
                  </span>
                </>
              )}
            </div>
            <h1 className="text-2xl font-bold text-[#F4F7FA]">
              Analysis Details
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void fetchRecord()}
              disabled={isLoading || !isBackendConfigured}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#102334] hover:bg-[#142B40] border border-[#F4F7FA]/15 text-xs font-medium text-[#F4F7FA] disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#00C8E8] ${
                  isLoading ? 'animate-spin' : ''
                }`}
              />
              <span>Refresh</span>
            </button>
            <Link
              to={`/professional/analysis?id=${encodeURIComponent(decodedId)}`}
              state={analysis ? { record: analysis } : undefined}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#102334] hover:bg-[#142B40] border border-[#00C8E8]/35 text-xs font-medium text-[#00C8E8] whitespace-nowrap"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Interactive Viewer</span>
            </Link>
            <Link
              to={`/professional/reports/${encodeURIComponent(decodedId)}`}
              state={analysis ? { record: analysis } : undefined}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#102334] hover:bg-[#142B40] border border-[#19B9A5]/35 text-xs font-medium text-[#19B9A5] whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Report Preview</span>
            </Link>
            <button
              type="button"
              onClick={() => void handleExportPdf()}
              disabled={!analysis || isExportingPdf}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] disabled:opacity-45 text-[#071421] text-xs font-semibold cursor-pointer whitespace-nowrap"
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

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        {!isBackendConfigured && (
          <div
            role="status"
            className="bg-[#102334] border border-[#F3B64C]/35 rounded-xl p-4 flex items-start gap-3 text-xs"
          >
            <ServerOff className="w-4 h-4 text-[#F3B64C] shrink-0 mt-0.5" />
            <div className="space-y-1 leading-relaxed">
              <p className="font-semibold text-[#F4F7FA]">
                FastAPI Backend Not Connected
              </p>
              <p className="text-[#9BAAB7]">
                Connect <span className="font-mono text-[#F4F7FA]">VITE_API_BASE_URL</span> to load clinical details, calibrated probabilities, overlays, and reports for study <span className="font-mono text-[#00C8E8]">{decodedId}</span>.
              </p>
            </div>
          </div>
        )}

        {loadError && (
          <div
            role="alert"
            className="bg-[#FF5C67]/10 border border-[#FF5C67]/40 rounded-xl p-4 flex items-start gap-3 text-xs text-[#F4F7FA]"
          >
            <AlertCircle className="w-4 h-4 text-[#FF5C67] shrink-0 mt-0.5" />
            <span>{loadError}</span>
          </div>
        )}

        {isLoading ? (
          <div className="min-h-[380px] bg-[#102334] border border-[#F4F7FA]/12 rounded-xl flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-7 h-7 text-[#00C8E8] animate-spin" />
            <p className="text-sm text-[#9BAAB7]">
              Loading analysis record from FastAPI...
            </p>
          </div>
        ) : !analysis ? (
          <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-10 text-center space-y-3">
            <h2 className="text-lg font-semibold text-[#F4F7FA]">
              Analysis Record Unavailable
            </h2>
            <p className="text-xs text-[#9BAAB7] max-w-md mx-auto leading-relaxed">
              No backend record was found for ID <span className="font-mono text-[#00C8E8]">{decodedId || '—'}</span>. Return to Analysis History or upload a radiograph when FastAPI is connected.
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <Link
                to="/professional/history"
                className="px-4 py-2 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] text-[#071421] text-xs font-semibold"
              >
                Back to Analysis History
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Top Metadata Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-5 text-xs">
              <div>
                <p className="text-[#9BAAB7]">Analysis ID</p>
                <p className="font-mono text-[#00C8E8] font-semibold mt-1 tabular-nums">
                  {analysis.id}
                </p>
              </div>
              <div>
                <p className="text-[#9BAAB7]">Date &amp; Time</p>
                <p className="font-mono text-[#F4F7FA] mt-1 tabular-nums">
                  {new Date(analysis.createdAt).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-[#9BAAB7]">Processing Status</p>
                <p className="text-[#F4F7FA] font-medium mt-1">
                  {PROCESSING_STATUS_LABELS[analysis.processingStatus]}
                </p>
              </div>
              <div>
                <p className="text-[#9BAAB7]">Result State</p>
                <p className="text-[#F4F7FA] font-semibold mt-1">
                  {analysis.resultState
                    ? RESULT_STATE_LABELS[analysis.resultState]
                    : 'Pending'}
                </p>
              </div>
            </div>

            {/* Visualisation & Telemetry Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7">
                <VisualisationCenterPanel
                  originalImageUrl={activeImageUrl}
                  fileName={analysis.fileName}
                  outputs={analysis.outputs}
                  isBackendConfigured={isBackendConfigured}
                />
              </div>
              <div className="lg:col-span-5">
                <AiAnalysisRightPanel
                  analysis={analysis}
                  isBackendConfigured={isBackendConfigured}
                />
              </div>
            </div>

            {/* Safety Gate & Reliability Passport */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-6">
                <SafetyGatePanel
                  analysis={analysis}
                  isBackendConfigured={isBackendConfigured}
                />
              </div>
              <div className="xl:col-span-6">
                <ReliabilityPassportCard analysis={analysis} />
              </div>
            </div>

            {/* Limitations & Disclaimer */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-5 space-y-2">
                <p className="text-xs font-mono text-[#00C8E8]">
                  Model &amp; Scope Limitations
                </p>
                <p className="text-xs text-[#9BAAB7] leading-relaxed">
                  {analysis.limitations ||
                    'Evaluation is restricted to supported extremity radiograph views. Out-of-distribution anatomy, metallic fixation hardware, or suboptimal projections may elevate prediction uncertainty.'}
                </p>
              </div>

              <div className="bg-[#102334] border border-[#FF5C67]/35 rounded-xl p-5 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-[#FF5C67] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-mono text-[#FF5C67]">
                    Clinical Disclaimer
                  </p>
                  <p className="text-xs text-[#F4F7FA]/90 leading-relaxed">
                    {CLINICAL_REPORT_DISCLAIMER}
                  </p>
                </div>
              </div>
            </div>

            {/* Report Actions & Clinician Notes */}
            <AnalysisReportPanel
              analysis={analysis}
              isBackendConfigured={isBackendConfigured}
              onSessionExpired={handleSessionExpired}
              onNoteSaved={(note) =>
                setAnalysis((prev) =>
                  prev ? { ...prev, clinicianNote: note } : prev
                )
              }
            />
          </>
        )}
      </div>
    </div>
  );
}
