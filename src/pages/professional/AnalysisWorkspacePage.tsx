import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  LogOut,
  RefreshCw,
  ServerOff,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AuthServiceError, isBackendConfigured } from '../../services/authService';
import { professionalService } from '../../services/professionalService';
import { AnalysisRecord } from '../../types/analysis';
import { ROLE_LABELS } from '../../types/auth';
import { OriginalImageViewerPanel } from '../../components/analysis/OriginalImageViewerPanel';
import { VisualisationCenterPanel } from '../../components/analysis/VisualisationCenterPanel';
import { AiAnalysisRightPanel } from '../../components/analysis/AiAnalysisRightPanel';
import { SafetyGatePanel } from '../../components/analysis/SafetyGatePanel';
import { ReliabilityPassportCard } from '../../components/analysis/ReliabilityPassportCard';
import { AnalysisReportPanel } from '../../components/analysis/AnalysisReportPanel';

export function AnalysisWorkspacePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const analysisId = searchParams.get('id')?.trim() ?? '';
  const passedRecord =
    (location.state as { record?: AnalysisRecord } | null)?.record ?? null;

  const demoDefaultAnalysis: AnalysisRecord = {
    id: analysisId || 'demo-workspace-001',
    fileName: 'hero_radiograph_wrist_1798207251449.jpg',
    userId: user?.id ?? 'demo-doctor',
    patientReferenceId: 'FG-DEMO-001',
    anatomicalRegion: 'Distal Radius & Wrist',
    viewProjection: 'PA Radiograph',
    imageQualityStatus: 'OPTIMAL',
    processingStatus: 'COMPLETED',
    modelVersion: 'FG-Vision-v2.4',
    fractureLikelihoodScore: 0.94,
    confidenceBand: 'HIGH',
    epistemicUncertainty: 0.012,
    aleatoricUncertainty: 0.018,
    oodStatus: 'IN_DISTRIBUTION',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    reviewStatus: 'VERIFIED',
    clinicianNote: 'Transverse cortical discontinuity along distal radial metaphysis confirmed.',
    outputs: {
      originalImageUrl: '/src/assets/images/hero_radiograph_wrist_1798207251449.jpg',
      detectionAvailable: true,
      detectionBoxes: [
        { id: 'roi-1', x: 44, y: 41, width: 17, height: 29, label: 'Distal Radius ROI' }
      ],
      segmentationAvailable: true,
      gradCamAvailable: true,
      detectionBoxUrl: '/src/assets/images/hero_radiograph_wrist_1798207251449.jpg',
      segmentationMaskUrl: '/src/assets/images/hero_radiograph_wrist_1798207251449.jpg',
      gradcamHeatmapUrl: '/src/assets/images/hero_radiograph_wrist_1798207251449.jpg',
      roiBox: { x: 44, y: 41, width: 17, height: 29, label: 'Distal Radius ROI' },
      heatmapIntensity: 0.88,
    },
  };

  const [analysis, setAnalysis] = useState<AnalysisRecord | null>(
    passedRecord ?? demoDefaultAnalysis
  );
  const [isLoading, setIsLoading] = useState<boolean>(
    Boolean(analysisId && isBackendConfigured && !passedRecord)
  );
  const [loadError, setLoadError] = useState<string>('');

  // Optional local radiograph staging for immediate viewer inspection
  const [localFile, setLocalFile] = useState<File | null>(null);
  const [localObjectUrl, setLocalObjectUrl] = useState<string | undefined>(
    undefined
  );

  useEffect(() => {
    return () => {
      if (localObjectUrl) {
        URL.revokeObjectURL(localObjectUrl);
      }
    };
  }, [localObjectUrl]);

  const handleSessionExpired = useCallback(() => {
    void logout('expired');
    navigate('/login?reason=session_expired', { replace: true });
  }, [logout, navigate]);

  const fetchAnalysis = useCallback(async () => {
    if (!analysisId) return;
    setLoadError('');
    if (!isBackendConfigured) {
      return;
    }

    setIsLoading(true);
    try {
      const data = await professionalService.getAnalysisById(analysisId);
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
  }, [analysisId, handleSessionExpired]);

  useEffect(() => {
    void fetchAnalysis();
  }, [fetchAnalysis]);

  const handleSelectLocalFile = (file: File) => {
    if (localObjectUrl) {
      URL.revokeObjectURL(localObjectUrl);
    }
    const nextUrl = URL.createObjectURL(file);
    setLocalFile(file);
    setLocalObjectUrl(nextUrl);
  };

  const handleClearLocalFile = () => {
    if (localObjectUrl) {
      URL.revokeObjectURL(localObjectUrl);
    }
    setLocalFile(null);
    setLocalObjectUrl(undefined);
  };

  const handleSignOut = async () => {
    await logout('manual');
    navigate('/login', { replace: true });
  };

  const activeImageUrl =
    analysis?.outputs?.originalImageUrl || analysis?.imageUrl || localObjectUrl;
  const activeFileName = analysis?.fileName || localFile?.name;

  if (!user) return null;

  return (
    <div className="xray-workspace-theme min-h-[calc(100vh-4rem)] text-[#F5F6F7]">
      {/* Workstation Top Bar */}
      <header className="bg-[#181C22] border-b border-[#AAB2BA]/20 px-4 sm:px-6 lg:px-8 py-4">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
              <Link
                to="/professional/dashboard"
                className="inline-flex items-center gap-1.5 text-[#F0A43A] hover:text-white transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </Link>
              <span aria-hidden="true" className="text-[#AAB2BA]">
                /
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#35A77A]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{ROLE_LABELS[user.role]}</span>
              </span>
              {analysisId && (
                <>
                  <span aria-hidden="true" className="text-[#AAB2BA]">
                    ·
                  </span>
                  <span className="text-[#F5F6F7] tabular-nums font-bold">
                    Study {analysisId}
                  </span>
                </>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#F5F6F7]">
              X-Ray Radiology Analysis Workspace
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {analysisId && (
              <button
                type="button"
                onClick={() => void fetchAnalysis()}
                disabled={isLoading || !isBackendConfigured}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#102334] hover:bg-[#142B40] border border-[#F4F7FA]/15 text-xs font-medium text-[#F4F7FA] disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-[#00C8E8] ${
                    isLoading ? 'animate-spin' : ''
                  }`}
                />
                <span>Refresh Study</span>
              </button>
            )}
            <Link
              to="/professional/dashboard?view=new-analysis"
              className="inline-flex items-center px-3.5 py-2 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] text-[#071421] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Upload New Study
            </Link>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#102334] hover:bg-[#142B40] border border-[#F4F7FA]/15 text-xs font-medium text-[#F4F7FA] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-[#FF5C67]" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Canvas */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {!isBackendConfigured && (
          <div
            role="status"
            className="bg-[#102334] border border-[#F3B64C]/35 rounded-xl p-4 flex items-start gap-3 text-xs"
          >
            <ServerOff className="w-4 h-4 text-[#F3B64C] shrink-0 mt-0.5" />
            <div className="space-y-1 leading-relaxed">
              <p className="font-semibold text-[#F4F7FA]">
                FastAPI Inference Backend Not Connected
              </p>
              <p className="text-[#9BAAB7]">
                Configure <span className="font-mono text-[#F4F7FA]">VITE_API_BASE_URL</span> to load study predictions, detection boxes, segmentation masks, and Grad-CAM overlays. Model output tabs remain disabled until real outputs are returned, and no synthetic confidence values are shown.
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
          <div className="min-h-[420px] bg-[#102334] border border-[#F4F7FA]/12 rounded-xl flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-7 h-7 text-[#00C8E8] animate-spin" />
            <p className="text-sm text-[#9BAAB7]">
              Loading study data from FastAPI...
            </p>
          </div>
        ) : (
          <>
            {/* Three-Panel Radiology Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* LEFT PANEL — ORIGINAL IMAGE */}
              <div className="lg:col-span-4">
                <OriginalImageViewerPanel
                  imageUrl={activeImageUrl}
                  fileName={activeFileName}
                  onSelectLocalFile={handleSelectLocalFile}
                  onClearLocalFile={handleClearLocalFile}
                  isLocalPreview={Boolean(localObjectUrl && !analysis?.imageUrl)}
                />
              </div>

              {/* CENTRE PANEL — VISUALISATION */}
              <div className="lg:col-span-5">
                <VisualisationCenterPanel
                  originalImageUrl={activeImageUrl}
                  fileName={activeFileName}
                  outputs={analysis?.outputs}
                  isBackendConfigured={isBackendConfigured}
                />
              </div>

              {/* RIGHT PANEL — AI ANALYSIS */}
              <div className="lg:col-span-3">
                <AiAnalysisRightPanel
                  analysis={analysis}
                  isBackendConfigured={isBackendConfigured}
                />
              </div>
            </div>

            {/* SIGNATURE FEATURES: SAFETY GATE & RELIABILITY PASSPORT */}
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

            {/* ANALYSIS REPORT PANEL */}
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
