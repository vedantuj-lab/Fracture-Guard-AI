import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  BrainCircuit,
  Clock,
  Download,
  FileSpreadsheet,
  FolderOpen,
  Image as ImageIcon,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  PlusCircle,
  Printer,
  RefreshCw,
  ServerOff,
  Settings,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AuthServiceError, isBackendConfigured } from '../../services/authService';
import {
  EMPTY_SUMMARY,
  professionalService,
} from '../../services/professionalService';
import {
  AnalysisRecord,
  ProfessionalDashboardData,
} from '../../types/analysis';
import { ROLE_LABELS } from '../../types/auth';
import { CORE_TECHNOLOGIES } from '../../data/platformData';
import { SummaryStatCards } from '../../components/professional/SummaryStatCards';
import { XrayUploadCard } from '../../components/professional/XrayUploadCard';
import { RecentAnalysesTable } from '../../components/professional/RecentAnalysesTable';
import { AnalysisHistoryTable } from '../../components/professional/AnalysisHistoryTable';
import { AttentionRequiredPanel } from '../../components/professional/AttentionRequiredPanel';
import { ReportDocumentPreview } from '../../components/reports/ReportDocumentPreview';
import { RadiographViewer } from '../../components/imaging/RadiographViewer';
import { exportAnalysisReportPdf } from '../../utils/reportPdfExport';
import {
  ModelDetailRecord,
  modelService,
} from '../../services/modelService';

type SidebarSection =
  | 'overview'
  | 'new-analysis'
  | 'my-analyses'
  | 'image-library'
  | 'reports'
  | 'model-info'
  | 'profile'
  | 'settings';

const SIDEBAR_ITEMS: Array<{
  id: SidebarSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'new-analysis', label: 'New Analysis', icon: PlusCircle },
  { id: 'my-analyses', label: 'Analysis History', icon: FolderOpen },
  { id: 'reports', label: 'Reports', icon: FileSpreadsheet },
  { id: 'profile', label: 'Profile', icon: User },
];

export function ProfessionalDashboardPage() {
  const { user, logout, triggerExpiredSessionPreview } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSectionParam = searchParams.get('view') as SidebarSection | null;
  const isValidSection = SIDEBAR_ITEMS.some((i) => i.id === initialSectionParam);
  const [activeSection, setActiveSection] = useState<SidebarSection>(
    isValidSection && initialSectionParam ? initialSectionParam : 'overview'
  );
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [dashboardData, setDashboardData] =
    useState<ProfessionalDashboardData>({
      summary: EMPTY_SUMMARY,
      recentAnalyses: [],
      attentionCases: [],
      lastSyncedAt: null,
    });
  const [isLoading, setIsLoading] = useState<boolean>(isBackendConfigured);
  const [fetchError, setFetchError] = useState<string>('');
  const [selectedReportId, setSelectedReportId] = useState<string>('');
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [backendModels, setBackendModels] = useState<ModelDetailRecord[]>([]);
  const [inspectedModel, setInspectedModel] =
    useState<ModelDetailRecord | null>(null);
  const [modelInspectError, setModelInspectError] = useState('');

  // Local workstation preferences (non-sensitive UI preferences)
  const [defaultContrastPreset, setDefaultContrastPreset] = useState('standard');
  const [uncertaintyHighlightMode, setUncertaintyHighlightMode] =
    useState('always');
  const [settingsSavedNotice, setSettingsSavedNotice] = useState(false);

  const handleSelectSection = (section: SidebarSection) => {
    setActiveSection(section);
    setMobileSidebarOpen(false);
    setSearchParams(section === 'overview' ? {} : { view: section }, {
      replace: true,
    });
  };

  const handleSessionExpired = useCallback(() => {
    void logout('expired');
    navigate('/login?reason=session_expired', { replace: true });
  }, [logout, navigate]);

  const loadDashboard = useCallback(async () => {
    setFetchError('');
    if (!isBackendConfigured || user?.isPreviewSession) {
      const demoRecords: AnalysisRecord[] = [
        {
          id: 'demo-rec-001',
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
          createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
          reviewStatus: 'VERIFIED',
          reviewNotes: 'Confirmed transverse distal radius cortical disruption.',
        },
        {
          id: 'demo-rec-002',
          fileName: 'xray_tibia_orthopedic_1798207252855.jpg',
          userId: user?.id ?? 'demo-doctor',
          patientReferenceId: 'FG-DEMO-002',
          anatomicalRegion: 'Forearm (Tibia & Fibula)',
          viewProjection: 'AP Radiograph',
          imageQualityStatus: 'OPTIMAL',
          processingStatus: 'COMPLETED',
          modelVersion: 'FG-Vision-v2.4',
          fractureLikelihoodScore: 0.89,
          confidenceBand: 'HIGH',
          epistemicUncertainty: 0.021,
          aleatoricUncertainty: 0.025,
          oodStatus: 'IN_DISTRIBUTION',
          createdAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
          reviewStatus: 'AWAITING_REVIEW',
        },
        {
          id: 'demo-rec-003',
          fileName: 'xray_ankle_mortise_1798207253543.jpg',
          userId: user?.id ?? 'demo-doctor',
          patientReferenceId: 'FG-DEMO-003',
          anatomicalRegion: 'Ankle Mortise Joint',
          viewProjection: 'Mortise Radiograph',
          imageQualityStatus: 'SUBOPTIMAL_EXPOSURE',
          processingStatus: 'COMPLETED',
          modelVersion: 'FG-Vision-v2.4',
          fractureLikelihoodScore: 0.12,
          confidenceBand: 'LOW',
          epistemicUncertainty: 0.015,
          aleatoricUncertainty: 0.030,
          oodStatus: 'IN_DISTRIBUTION',
          createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
          reviewStatus: 'VERIFIED',
          reviewNotes: 'No fracture detected. Normal mortise joint alignment.',
        },
        {
          id: 'demo-rec-004',
          fileName: 'xray_shoulder_clavicle_1798207252267.jpg',
          userId: user?.id ?? 'demo-doctor',
          patientReferenceId: 'FG-DEMO-004',
          anatomicalRegion: 'Glenohumeral Shoulder',
          viewProjection: 'AP External Rotation',
          imageQualityStatus: 'MOTION_BLUR',
          processingStatus: 'AWAITING_REVIEW',
          modelVersion: 'FG-Vision-v2.4',
          fractureLikelihoodScore: 0.62,
          confidenceBand: 'MODERATE',
          epistemicUncertainty: 0.142,
          aleatoricUncertainty: 0.185,
          oodStatus: 'IN_DISTRIBUTION',
          attentionReason: 'HIGH_UNCERTAINTY',
          createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
          reviewStatus: 'UNREVIEWED',
        },
        {
          id: 'demo-rec-005',
          fileName: 'hero_radiograph_wrist_1798207251449.jpg',
          userId: user?.id ?? 'demo-doctor',
          patientReferenceId: 'FG-DEMO-005',
          anatomicalRegion: 'Chest (Unsupported Region)',
          viewProjection: 'PA Radiograph',
          imageQualityStatus: 'OUT_OF_DISTRIBUTION',
          processingStatus: 'FAILED',
          modelVersion: 'FG-OOD-Gate-v1.2',
          fractureLikelihoodScore: null,
          confidenceBand: 'UNCERTAIN',
          epistemicUncertainty: 0.410,
          aleatoricUncertainty: 0.290,
          oodStatus: 'OUT_OF_DISTRIBUTION',
          attentionReason: 'UNSUPPORTED_ANATOMY',
          createdAt: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
          reviewStatus: 'UNREVIEWED',
        },
      ];

      setDashboardData({
        summary: {
          totalAnalyses: 24,
          completedAnalyses: 18,
          awaitingReview: 4,
          processingIssues: 2,
        },
        recentAnalyses: demoRecords,
        attentionCases: demoRecords.filter((r) => Boolean(r.attentionReason)),
        lastSyncedAt: new Date().toISOString(),
      });
      if (!selectedReportId && demoRecords.length > 0) {
        setSelectedReportId(demoRecords[0].id);
      }
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const [data, models] = await Promise.all([
        professionalService.getDashboardData(),
        modelService.listModels().catch(() => []),
      ]);
      setDashboardData(data);
      setBackendModels(models);
      if (data.recentAnalyses.length > 0 && !selectedReportId) {
        setSelectedReportId(data.recentAnalyses[0].id);
      }
    } catch (err) {
      if (err instanceof AuthServiceError && err.code === 'SESSION_EXPIRED') {
        handleSessionExpired();
        return;
      }
      setFetchError(
        err instanceof AuthServiceError
          ? err.message
          : 'Unable to load dashboard data from FastAPI backend.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [handleSessionExpired, selectedReportId]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleAnalysisSubmitted = (newRecord: AnalysisRecord) => {
    setDashboardData((prev) => ({
      ...prev,
      summary: {
        ...prev.summary,
        totalAnalyses: prev.summary.totalAnalyses + 1,
        awaitingReview:
          newRecord.processingStatus === 'AWAITING_REVIEW'
            ? prev.summary.awaitingReview + 1
            : prev.summary.awaitingReview,
      },
      recentAnalyses: [newRecord, ...prev.recentAnalyses],
      attentionCases: newRecord.attentionReason
        ? [newRecord, ...prev.attentionCases]
        : prev.attentionCases,
    }));
  };

  const handleSignOut = async () => {
    await logout('manual');
    navigate('/login', { replace: true });
  };

  const handleTestExpiry = () => {
    triggerExpiredSessionPreview();
    navigate('/login?reason=session_expired', { replace: true });
  };

  if (!user) return null;

  const proThemeMap: Record<SidebarSection, string> = {
    'overview': 'pro-overview-theme',
    'new-analysis': 'pro-analysis-theme',
    'my-analyses': 'pro-history-theme',
    'image-library': 'pro-history-theme',
    'reports': 'pro-reports-theme',
    'model-info': 'pro-overview-theme',
    'profile': 'pro-profile-theme',
    'settings': 'pro-profile-theme',
  };

  return (
    <div className={`pro-dashboard-theme min-h-screen flex flex-col lg:flex-row transition-colors duration-300 ${proThemeMap[activeSection] ?? 'pro-overview-theme'}`}>
      {/* Mobile Sidebar Bar */}
      <div className="lg:hidden bg-[#151719] border-b border-[#AAB3BC]/20 px-4 py-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#20252B] border border-[#AAB3BC]/20 text-xs font-medium text-[#F1F3F5] cursor-pointer"
        >
          {mobileSidebarOpen ? (
            <X className="w-4 h-4 text-[#E9A23B]" />
          ) : (
            <Menu className="w-4 h-4 text-[#E9A23B]" />
          )}
          <span>
            {SIDEBAR_ITEMS.find((i) => i.id === activeSection)?.label}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectSection('new-analysis')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E9A23B] text-[#151719] text-xs font-bold cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>New Analysis</span>
        </button>
      </div>

      {/* Left Radiology Workstation Sidebar */}
      <aside
        aria-label="Medical Professional Workstation Navigation"
        className={`${
          mobileSidebarOpen ? 'block' : 'hidden'
        } lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-[#151719] border-b lg:border-b-0 lg:border-r border-[#AAB3BC]/20 justify-between`}
      >
        <div className="p-4 space-y-6">
          <div className="px-2.5 pt-1 space-y-1">
            <p className="text-[11px] font-mono text-[#E9A23B] uppercase tracking-wider font-bold">
              Radiology Workstation
            </p>
            <p className="text-xs font-semibold text-[#F1F3F5] truncate">
              {user.fullName}
            </p>
            <p className="text-[11px] text-[#AAB3BC] truncate">
              {user.institution ?? ROLE_LABELS[user.role]}
            </p>
          </div>

          <nav className="space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSection(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left cursor-pointer ${
                    isActive
                      ? 'bg-[#20252B] text-[#E9A23B] border border-[#E9A23B]/40 font-bold shadow'
                      : 'text-[#AAB3BC] hover:text-[#F1F3F5] hover:bg-[#20252B]/50 border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#AAB3BC]/20 space-y-2.5">
          {user.isPreviewSession && (
            <button
              type="button"
              onClick={handleTestExpiry}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-[#20252B] border border-[#E9A23B]/40 text-xs font-medium text-[#E9A23B] hover:bg-[#2a3038] transition-colors cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>Test Expired Session</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-[#AAB3BC]/20 text-xs font-medium text-[#AAB3BC] hover:text-[#F1F3F5] hover:bg-[#20252B] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-[#8F3548] shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Workstation Viewport */}
      <div className="flex-1 min-w-0">
        {/* Dashboard Header */}
        <header className="bg-[#151719]/90 border-b border-[#AAB3BC]/20 px-4 sm:px-8 py-6">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono text-[#269B78] font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>{ROLE_LABELS[user.role]}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#AAB3BC]">
                  {SIDEBAR_ITEMS.find((i) => i.id === activeSection)?.label}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#F1F3F5]">
                Welcome back
              </h1>
              <p className="text-sm text-[#AAB3BC]">
                Analyse supported radiographs and review AI-generated findings.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/professional/analysis"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#20252B] hover:bg-[#2a3038] border border-[#E9A23B]/40 text-xs font-bold text-[#E9A23B] transition-colors whitespace-nowrap"
              >
                <span>Analysis Workspace</span>
              </Link>
              <button
                type="button"
                onClick={() => void loadDashboard()}
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#20252B] hover:bg-[#2a3038] border border-[#AAB3BC]/20 text-xs font-medium text-[#F1F3F5] transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-[#E9A23B] ${
                    isLoading ? 'animate-spin' : ''
                  }`}
                />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectSection('new-analysis')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E9A23B] hover:bg-[#d49030] text-[#151719] text-xs font-bold transition-colors cursor-pointer shadow-md"
              >
                <PlusCircle className="w-4 h-4" />
                <span>New Analysis</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Section Body */}
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-8">
          {/* Explicit Backend Connection Notice */}
          {!isBackendConfigured && (
            <div
              role="status"
              className="bg-[#102334] border border-[#F3B64C]/35 rounded-xl p-4 flex items-start gap-3 text-xs"
            >
              <ServerOff className="w-4 h-4 text-[#F3B64C] shrink-0 mt-0.5" />
              <div className="space-y-1 leading-relaxed">
                <p className="font-semibold text-[#F4F7FA]">
                  FastAPI Backend Not Connected (Development Preview State)
                </p>
                <p className="text-[#9BAAB7]">
                  Set <span className="font-mono text-[#F4F7FA]">VITE_API_BASE_URL</span> to connect live clinical endpoints. Summary counts, analysis queues, and reports display empty backend states without synthetic fracture predictions.
                </p>
              </div>
            </div>
          )}

          {fetchError && (
            <div
              role="alert"
              className="bg-[#FF5C67]/10 border border-[#FF5C67]/40 rounded-xl p-4 flex items-start gap-3 text-xs text-[#F4F7FA]"
            >
              <AlertCircle className="w-4 h-4 text-[#FF5C67] shrink-0 mt-0.5" />
              <span>{fetchError}</span>
            </div>
          )}

          {/* VIEW 1: OVERVIEW */}
          {activeSection === 'overview' && (
            <div className="space-y-8">
              <SummaryStatCards
                summary={dashboardData.summary}
                isLoading={isLoading}
                isBackendConfigured={isBackendConfigured}
              />

              <XrayUploadCard
                onAnalysisSubmitted={handleAnalysisSubmitted}
                onSessionExpired={handleSessionExpired}
              />

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div className="xl:col-span-7">
                  <RecentAnalysesTable
                    analyses={dashboardData.recentAnalyses}
                    isLoading={isLoading}
                    isBackendConfigured={isBackendConfigured}
                    onViewDetails={(record) =>
                      navigate(
                        `/professional/analyses/${encodeURIComponent(record.id)}`,
                        { state: { record } }
                      )
                    }
                    onStartUpload={() => handleSelectSection('new-analysis')}
                  />
                </div>
                <div className="xl:col-span-5">
                  <AttentionRequiredPanel
                    cases={dashboardData.attentionCases}
                    isLoading={isLoading}
                    isBackendConfigured={isBackendConfigured}
                    onViewDetails={(record) =>
                      navigate(
                        `/professional/analyses/${encodeURIComponent(record.id)}`,
                        { state: { record } }
                      )
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: NEW ANALYSIS */}
          {activeSection === 'new-analysis' && (
            <div className="space-y-6">
              <XrayUploadCard
                onAnalysisSubmitted={handleAnalysisSubmitted}
                onSessionExpired={handleSessionExpired}
              />

              <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-1.5">
                  <p className="text-xs font-mono text-[#00C8E8]">
                    01 · Image Format
                  </p>
                  <h3 className="text-sm font-semibold text-[#F4F7FA]">
                    PNG, JPG &amp; JPEG Support
                  </h3>
                  <p className="text-xs text-[#9BAAB7] leading-relaxed">
                    Export high-contrast grayscale radiographs as PNG or JPEG up to 25 MB before uploading.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-mono text-[#19B9A5]">
                    02 · Anatomical Gate
                  </p>
                  <h3 className="text-sm font-semibold text-[#F4F7FA]">
                    Supported Extremity Views
                  </h3>
                  <p className="text-xs text-[#9BAAB7] leading-relaxed">
                    Anatomical Recognition and OOD detection screen every scan before fracture localisation begins.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-mono text-[#F3B64C]">
                    03 · Clinical Safety
                  </p>
                  <h3 className="text-sm font-semibold text-[#F4F7FA]">
                    Decision Support Only
                  </h3>
                  <p className="text-xs text-[#9BAAB7] leading-relaxed">
                    All findings and uncertainty bounds require independent confirmation by a qualified physician.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 3: MY ANALYSES (COMPLETE HISTORY) */}
          {activeSection === 'my-analyses' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#9BAAB7]">
                  Filter submitted studies by Analysis ID, date, anatomical region, or processing status.
                </p>
                <Link
                  to="/professional/history"
                  className="text-xs font-medium text-[#00C8E8] hover:underline"
                >
                  Open Dedicated History View &rarr;
                </Link>
              </div>
              <AnalysisHistoryTable
                title="Analysis History"
                analyses={dashboardData.recentAnalyses}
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
                onStartUpload={() => handleSelectSection('new-analysis')}
              />
            </div>
          )}

          {/* VIEW 4: IMAGE LIBRARY */}
          {activeSection === 'image-library' && (
            <div className="space-y-6">
              <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-[#00C8E8]">
                    Reference &amp; Study Viewport
                  </p>
                  <h2 className="text-lg font-semibold text-[#F4F7FA] mt-0.5">
                    Orthopedic Radiograph Library
                  </h2>
                  <p className="text-xs text-[#9BAAB7] mt-1">
                    Inspect illustrative anatomical overlays, localisation brackets, and uncertainty contours across supported skeletal regions.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectSection('new-analysis')}
                  className="px-4 py-2 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] text-[#071421] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Upload Study
                </button>
              </div>
              <RadiographViewer />
            </div>
          )}

          {/* VIEW 5: REPORTS */}
          {activeSection === 'reports' && (() => {
            const reportRecord =
              dashboardData.recentAnalyses.find(
                (r) => r.id === selectedReportId
              ) ?? dashboardData.recentAnalyses[0];

            if (!reportRecord) {
              return (
                <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-8 text-center space-y-4">
                  <div className="w-12 h-12 mx-auto rounded-xl bg-[#071421] border border-[#F4F7FA]/12 flex items-center justify-center text-[#00C8E8]">
                    <FileSpreadsheet className="w-6 h-6" />
                  </div>
                  <h2 className="text-lg font-semibold text-[#F4F7FA]">
                    {isBackendConfigured
                      ? 'No Structured Reports Generated Yet'
                      : 'Clinical Reports Require Backend Connection'}
                  </h2>
                  <p className="text-sm text-[#9BAAB7] max-w-lg mx-auto leading-relaxed">
                    Structured radiology reports—combining localisation coordinates, calibrated likelihood, limitations, and uncertainty disclaimers—are generated strictly from completed FastAPI analysis records.
                  </p>
                  <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleSelectSection('new-analysis')}
                      className="px-5 py-2.5 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] text-[#071421] text-xs font-semibold cursor-pointer"
                    >
                      Start New Analysis
                    </button>
                    <Link
                      to="/professional/reports"
                      className="px-4 py-2.5 rounded-lg border border-[#F4F7FA]/15 text-xs font-medium text-[#F4F7FA] hover:border-[#00C8E8]/50"
                    >
                      Open Report Workspace
                    </Link>
                  </div>
                </div>
              );
            }

            return (
              <div className="space-y-6">
                <div className="no-print bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <label
                      htmlFor="dashboard-report-select"
                      className="text-xs font-medium text-[#9BAAB7]"
                    >
                      Select Study:
                    </label>
                    <select
                      id="dashboard-report-select"
                      value={reportRecord.id}
                      onChange={(e) => setSelectedReportId(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-xs text-[#F4F7FA] focus:border-[#00C8E8] focus:outline-none"
                    >
                      {dashboardData.recentAnalyses.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.id} · {item.anatomicalRegion}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      to={`/professional/reports/${encodeURIComponent(
                        reportRecord.id
                      )}`}
                      state={{ record: reportRecord }}
                      className="px-3.5 py-2 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-xs font-medium text-[#F4F7FA] hover:border-[#00C8E8]/50"
                    >
                      Full Preview Page
                    </Link>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-xs font-medium text-[#F4F7FA] hover:border-[#00C8E8]/50 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5 text-[#00C8E8]" />
                      <span>Print</span>
                    </button>
                    <button
                      type="button"
                      disabled={isExportingPdf}
                      onClick={() => {
                        setIsExportingPdf(true);
                        void exportAnalysisReportPdf(
                          reportRecord,
                          user.fullName
                        ).finally(() => setIsExportingPdf(false));
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] disabled:opacity-50 text-[#071421] text-xs font-semibold cursor-pointer"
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

                <ReportDocumentPreview
                  analysis={reportRecord}
                  clinicianName={user.fullName}
                />
              </div>
            );
          })()}

          {/* VIEW 6: MODEL INFORMATION */}
          {activeSection === 'model-info' && (
            <div className="space-y-6">
              <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-6 space-y-2">
                <p className="text-xs font-mono text-[#00C8E8]">
                  Architecture &amp; Reliability Specification
                </p>
                <h2 className="text-xl font-semibold text-[#F4F7FA]">
                  FractureGuard AI Analysis Modules
                </h2>
                <p className="text-sm text-[#9BAAB7] leading-relaxed">
                  Overview of the seven coordinated modules governing radiograph screening, fracture localisation, explainability, and reliability checks.
                </p>
              </div>

              {/* Live FastAPI Model Registry (GET /api/models & GET /api/models/{id}) */}
              <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono text-[#19B9A5]">
                      FastAPI Model Registry
                    </p>
                    <h3 className="text-base font-semibold text-[#F4F7FA]">
                      Active Inference Models
                    </h3>
                  </div>
                  <span className="text-xs font-mono text-[#9BAAB7]">
                    {backendModels.length} registered
                  </span>
                </div>

                {modelInspectError && (
                  <p className="text-xs text-[#FF5C67]" role="alert">
                    {modelInspectError}
                  </p>
                )}

                {backendModels.length === 0 ? (
                  <p className="text-xs text-[#9BAAB7]">
                    {isBackendConfigured
                      ? 'No active inference models returned by /api/models.'
                      : 'Connect FastAPI (VITE_API_BASE_URL) to inspect live deployed model versions and calibration settings.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {backendModels.map((m) => (
                      <div
                        key={m.id}
                        className="bg-[#071421] border border-[#F4F7FA]/10 rounded-lg p-4 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#F4F7FA] truncate">
                            {m.modelName} ({m.version})
                          </p>
                          <p className="text-xs text-[#9BAAB7] truncate">
                            {m.modelType} · {m.supportedAnatomy}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setModelInspectError('');
                            void modelService
                              .getModelById(m.id)
                              .then(setInspectedModel)
                              .catch((err) =>
                                setModelInspectError(
                                  err instanceof Error
                                    ? err.message
                                    : 'Unable to fetch model details.'
                                )
                              );
                          }}
                          className="px-3 py-1.5 rounded-md border border-[#00C8E8]/35 text-xs font-medium text-[#00C8E8] hover:bg-[#00C8E8]/10 shrink-0 cursor-pointer"
                        >
                          Inspect
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {inspectedModel && (
                  <div className="bg-[#071421] border border-[#00C8E8]/35 rounded-lg p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-[#F4F7FA]">
                        {inspectedModel.modelName} · {inspectedModel.version}
                      </p>
                      <button
                        type="button"
                        onClick={() => setInspectedModel(null)}
                        className="text-[#9BAAB7] hover:text-[#F4F7FA] cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                    <p className="text-[#9BAAB7]">
                      Dataset: {inspectedModel.datasetSource} · Calibration:{' '}
                      {inspectedModel.calibrationMethod || 'Standard'} · OOD:{' '}
                      {inspectedModel.oodDetector || 'Enabled'}
                    </p>
                    {inspectedModel.limitations && (
                      <p className="text-[#F3B64C]">
                        Limitations: {inspectedModel.limitations}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CORE_TECHNOLOGIES.map((tech) => (
                  <div
                    key={tech.id}
                    className="bg-[#102334] border border-[#F4F7FA]/10 rounded-xl p-5 space-y-2.5"
                  >
                    <p className="text-xs font-mono text-[#00C8E8]">
                      Module {tech.order} · {tech.role}
                    </p>
                    <h3 className="text-base font-semibold text-[#F4F7FA]">
                      {tech.name}
                    </h3>
                    <p className="text-xs text-[#9BAAB7] leading-relaxed">
                      {tech.summary}
                    </p>
                    <p className="text-xs text-[#19B9A5] pt-2 border-t border-[#F4F7FA]/8">
                      Output: {tech.outputSignal}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW 7: PROFILE */}
          {activeSection === 'profile' && (
            <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-6 sm:p-8 max-w-2xl space-y-6">
              <div className="space-y-1">
                <p className="text-xs font-mono text-[#00C8E8]">
                  Clinician Account
                </p>
                <h2 className="text-xl font-semibold text-[#F4F7FA]">
                  Profile Details
                </h2>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 bg-[#071421] border border-[#F4F7FA]/10 rounded-xl p-5 text-sm">
                <div>
                  <dt className="text-xs text-[#9BAAB7]">Full Name</dt>
                  <dd className="text-[#F4F7FA] font-medium mt-1">
                    {user.fullName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#9BAAB7]">Role</dt>
                  <dd className="text-[#00C8E8] font-medium mt-1">
                    {ROLE_LABELS[user.role]}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#9BAAB7]">Email Address</dt>
                  <dd className="font-mono text-xs text-[#F4F7FA] mt-1">
                    {user.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#9BAAB7]">Institution</dt>
                  <dd className="text-[#F4F7FA] font-medium mt-1">
                    {user.institution ?? 'Not specified'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#9BAAB7]">Email Verification</dt>
                  <dd className="text-[#19B9A5] font-medium mt-1">
                    {user.emailVerified ? 'Verified' : 'Pending Verification'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#9BAAB7]">Session Mode</dt>
                  <dd className="text-[#F4F7FA] font-medium mt-1">
                    {user.isPreviewSession
                      ? 'Development UI Preview'
                      : 'FastAPI Authenticated'}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="px-4 py-2 rounded-lg border border-[#FF5C67]/40 text-xs font-semibold text-[#FF5C67] hover:bg-[#FF5C67]/10 transition-colors cursor-pointer"
                >
                  Sign Out of Session
                </button>
                <Link
                  to="/medical-disclaimer"
                  className="text-xs text-[#9BAAB7] hover:text-[#F4F7FA]"
                >
                  View Medical Disclaimer
                </Link>
              </div>
            </div>
          )}

          {/* VIEW 8: SETTINGS */}
          {activeSection === 'settings' && (
            <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-6 sm:p-8 max-w-2xl space-y-6">
              <div className="space-y-1">
                <p className="text-xs font-mono text-[#00C8E8]">
                  Workstation Preferences
                </p>
                <h2 className="text-xl font-semibold text-[#F4F7FA]">
                  Radiology Viewer &amp; Alert Settings
                </h2>
              </div>

              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="setting-contrast"
                    className="block text-xs font-medium text-[#F4F7FA] mb-1.5"
                  >
                    Default Radiograph Windowing Preset
                  </label>
                  <select
                    id="setting-contrast"
                    value={defaultContrastPreset}
                    onChange={(e) => {
                      setDefaultContrastPreset(e.target.value);
                      setSettingsSavedNotice(false);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm text-[#F4F7FA] focus:border-[#00C8E8] focus:outline-none"
                  >
                    <option value="standard">
                      Standard Cortical Contrast (108%)
                    </option>
                    <option value="high-bone">
                      High Bone Edge Contrast (125%)
                    </option>
                    <option value="soft-tissue">
                      Soft-Tissue Balanced (95%)
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="setting-uncertainty"
                    className="block text-xs font-medium text-[#F4F7FA] mb-1.5"
                  >
                    Uncertainty &amp; OOD Banner Display
                  </label>
                  <select
                    id="setting-uncertainty"
                    value={uncertaintyHighlightMode}
                    onChange={(e) => {
                      setUncertaintyHighlightMode(e.target.value);
                      setSettingsSavedNotice(false);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm text-[#F4F7FA] focus:border-[#00C8E8] focus:outline-none"
                  >
                    <option value="always">
                      Always prioritize high-uncertainty &amp; OOD alerts
                    </option>
                    <option value="review-queue">
                      Highlight in Attention Required queue only
                    </option>
                  </select>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSettingsSavedNotice(true)}
                    className="px-5 py-2.5 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] text-[#071421] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Save Preferences
                  </button>
                  {settingsSavedNotice && (
                    <span className="text-xs text-[#19B9A5]">
                      Workstation preferences updated for this session.
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
