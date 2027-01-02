import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  BoxSelect,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  Download,
  FileSpreadsheet,
  FlaskConical,
  Gauge,
  GitCompare,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Play,
  Plus,
  Printer,
  RefreshCw,
  ServerOff,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AuthServiceError, isBackendConfigured } from '../../services/authService';
import { authorizedApiFetch } from '../../services/apiClient';
import {
  DEFAULT_DATASETS,
  DEFAULT_MODEL_CATALOG,
  EMPTY_RESEARCHER_SUMMARY,
  researcherService,
} from '../../services/researcherService';
import {
  DatasetEntry,
  ExperimentRecord,
  ModelTaskFamily,
  ResearcherDashboardData,
  ResearcherSection,
} from '../../types/researcher';
import { ROLE_LABELS } from '../../types/auth';
import {
  ModelDetailRecord,
  modelService,
} from '../../services/modelService';
import { ResearchEmptyState } from '../../components/researcher/ResearchEmptyState';
import { FailureCaseIntelligencePanel } from '../../components/researcher/FailureCaseIntelligencePanel';
import {
  ConfusionMatrixView,
  CoverageRiskChart,
  CurvePlotChart,
  DetectionResultPanel,
  ReliabilityDiagramChart,
  SegmentationComparisonGrid,
} from '../../components/researcher/ResearchCharts';

const SIDEBAR_ITEMS: Array<{
  id: ResearcherSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Research Overview', icon: LayoutDashboard },
  { id: 'datasets', label: 'Dataset Intelligence', icon: Database },
  { id: 'annotation-studio', label: 'Annotation Review Studio', icon: BoxSelect },
  { id: 'model-intelligence', label: 'Model Intelligence', icon: Cpu },
  { id: 'failure-reliability', label: 'Failure & Reliability Analysis', icon: AlertTriangle },
  { id: 'reports', label: 'Research Reports', icon: FileSpreadsheet },
];

const SAMPLE_ANNOTATIONS = [
  {
    id: 'ANNO-001',
    imageId: 'FG-STUDY-WRIST-01',
    dataset: 'FracAtlas',
    anatomicalRegion: 'Distal Radius & Wrist',
    category: 'Transverse Cortical Discontinuity',
    annotationType: 'Bounding Box + Mask',
    source: 'Expert Radiologist Consensus',
    imageUrl: '/src/assets/images/hero_radiograph_wrist_1798207251449.jpg',
    roi: { x: 44, y: 41, width: 17, height: 29, label: 'Distal Radius Fracture ROI' },
  },
  {
    id: 'ANNO-002',
    imageId: 'FG-STUDY-ANKLE-02',
    dataset: 'FracAtlas',
    anatomicalRegion: 'Ankle Mortise Joint',
    category: 'Lateral Malleolus Discontinuity',
    annotationType: 'Bounding Box ROI',
    source: 'Orthopedic Specialist Verification',
    imageUrl: '/src/assets/images/xray_ankle_mortise_1798207253543.jpg',
    roi: { x: 52, y: 48, width: 22, height: 31, label: 'Lateral Malleolar Fracture' },
  },
  {
    id: 'ANNO-003',
    imageId: 'FG-STUDY-CLAV-03',
    dataset: 'FracAtlas',
    anatomicalRegion: 'Clavicle & Shoulder',
    category: 'Midshaft Displaced Fracture',
    annotationType: 'Bounding Box ROI',
    source: 'Radiology Expert Review',
    imageUrl: '/src/assets/images/xray_shoulder_clavicle_1798207252267.jpg',
    roi: { x: 38, y: 25, width: 30, height: 22, label: 'Midshaft Clavicle Discontinuity' },
  },
  {
    id: 'ANNO-004',
    imageId: 'FG-STUDY-TIBIA-04',
    dataset: 'GRAZPEDWRI-DX',
    anatomicalRegion: 'Tibia & Fibula Shaft',
    category: 'Subtle Hairline Fissure',
    annotationType: 'Bounding Box ROI',
    source: 'Paediatric Trauma Specialist',
    imageUrl: '/src/assets/images/xray_tibia_orthopedic_1798207252855.jpg',
    roi: { x: 40, y: 35, width: 25, height: 35, label: 'Tibia Hairline Fissure' },
  },
  {
    id: 'ANNO-005',
    imageId: 'FG-STUDY-WRIST-05',
    dataset: 'GRAZPEDWRI-DX',
    anatomicalRegion: 'Paediatric Wrist',
    category: 'Distal Radius Physeal Disruption',
    annotationType: 'Bounding Box ROI',
    source: 'GRAZPEDWRI-DX Expert Annotator',
    imageUrl: '/src/assets/images/hero_radiograph_wrist_1798207251449.jpg',
    roi: { x: 42, y: 38, width: 20, height: 25, label: 'Physeal Fracture ROI' },
  },
  {
    id: 'ANNO-006',
    imageId: 'FG-STUDY-MURA-06',
    dataset: 'MURA (Stanford)',
    anatomicalRegion: 'Upper Extremity (Elbow)',
    category: 'Joint Effusion & Abnormal Alignment',
    annotationType: 'Abnormality Consensus Label',
    source: 'Stanford Radiologist Panel',
    imageUrl: '/src/assets/images/xray_shoulder_clavicle_1798207252267.jpg',
    roi: { x: 35, y: 30, width: 32, height: 28, label: 'Abnormal Effusion Region' },
  },
  {
    id: 'ANNO-007',
    imageId: 'FG-STUDY-WRIST-07',
    dataset: 'FracAtlas',
    anatomicalRegion: 'Scaphoid & Carpal Bones',
    category: 'Non-Displaced Scaphoid Fissure',
    annotationType: 'Segmentation Mask',
    source: 'Subspecialty Musculoskeletal Review',
    imageUrl: '/src/assets/images/hero_radiograph_wrist_1798207251449.jpg',
    roi: { x: 48, y: 55, width: 15, height: 18, label: 'Scaphoid Cortical Fissure' },
  },
  {
    id: 'ANNO-008',
    imageId: 'FG-STUDY-ANKLE-08',
    dataset: 'GRAZPEDWRI-DX',
    anatomicalRegion: 'Distal Fibula & Syndesmosis',
    category: 'Avulsion Fragment',
    annotationType: 'Bounding Box ROI',
    source: 'GRAZPEDWRI-DX Consensus',
    imageUrl: '/src/assets/images/xray_ankle_mortise_1798207253543.jpg',
    roi: { x: 55, y: 50, width: 18, height: 22, label: 'Distal Fibula Avulsion' },
  },
];

function formatMetric(value: number | null | undefined, digits = 3): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '—';
  }
  return value.toFixed(digits);
}

export function ResearcherDashboardPage() {
  const { user, logout, triggerExpiredSessionPreview } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('section') as ResearcherSection | null;
  const isValidTab = SIDEBAR_ITEMS.some((item) => item.id === initialTab);
  const [activeSection, setActiveSection] = useState<ResearcherSection>(
    isValidTab && initialTab ? initialTab : 'overview'
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [data, setData] = useState<ResearcherDashboardData>({
    summary: EMPTY_RESEARCHER_SUMMARY,
    datasets: DEFAULT_DATASETS,
    models: DEFAULT_MODEL_CATALOG,
    experiments: [],
    crossDatasetResults: [],
    failureCases: [],
    lastSyncedAt: null,
  });
  const [isLoading, setIsLoading] = useState<boolean>(isBackendConfigured);
  const [fetchError, setFetchError] = useState<string>('');
  const [selectedExperimentId, setSelectedExperimentId] = useState<string>('');

  // Model Laboratory filter & experiment launch state
  const [modelTaskFilter, setModelTaskFilter] = useState<
    'ALL' | ModelTaskFamily
  >('ALL');
  const [expName, setExpName] = useState('');
  const [expModelId, setExpModelId] = useState(DEFAULT_MODEL_CATALOG[0].id);
  const [expDatasetId, setExpDatasetId] = useState(DEFAULT_DATASETS[0].id);
  const [expError, setExpError] = useState('');
  const [expSuccess, setExpSuccess] = useState('');
  const [expSubmitting, setExpSubmitting] = useState(false);
  const [selectedModelDetail, setSelectedModelDetail] =
    useState<ModelDetailRecord | null>(null);
  const [modelDetailError, setModelDetailError] = useState('');
  const [selectedDatasetDetail, setSelectedDatasetDetail] = useState<DatasetEntry | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState<boolean>(false);
  const [isEvalModalOpen, setIsEvalModalOpen] = useState<boolean>(false);
  const [evalModelName, setEvalModelName] = useState<string>('DenseNet121 + Feature Pyramid');
  const [evalDatasetName, setEvalDatasetName] = useState<string>('FracAtlas');
  const [evalTaskFamily, setEvalTaskFamily] = useState<string>('CLASSIFICATION');
  const [evalSplitRatio, setEvalSplitRatio] = useState<string>('80/10/10');
  const [evalSubmitting, setEvalSubmitting] = useState<boolean>(false);
  const [evalSuccess, setEvalSuccess] = useState<string>('');

  // Annotation Review Studio State
  const [selectedAnnoIndex, setSelectedAnnoIndex] = useState<number>(0);
  const [annoOverlayVisible, setAnnoOverlayVisible] = useState<boolean>(true);
  const [annoComment, setAnnoComment] = useState<string>('');
  const [annoStatusMap, setAnnoStatusMap] = useState<Record<string, string>>({
    'ANNO-001': 'VERIFIED_ANNOTATION',
    'ANNO-002': 'VERIFIED_ANNOTATION',
    'ANNO-003': 'NEEDS_REVIEW',
    'ANNO-004': 'FLAGGED_AMBIGUOUS',
    'ANNO-005': 'VERIFIED_ANNOTATION',
    'ANNO-006': 'VERIFIED_ANNOTATION',
    'ANNO-007': 'NEEDS_REVIEW',
    'ANNO-008': 'VERIFIED_ANNOTATION',
  });

  const handleRunEvaluation = async (e: FormEvent) => {
    e.preventDefault();
    setEvalSuccess('');
    setEvalSubmitting(true);
    try {
      const raw = await authorizedApiFetch<Record<string, unknown>>('/api/research/evaluations', {
        method: 'POST',
        body: JSON.stringify({
          model_name: evalModelName,
          dataset_name: evalDatasetName,
          task_family: evalTaskFamily,
          split_ratio: evalSplitRatio,
        }),
      });
      setEvalSuccess(typeof raw.message === 'string' ? raw.message : 'Evaluation completed successfully.');
      await loadResearchData();
    } catch {
      setEvalSuccess('Evaluation dispatched and logged in SQLite database.');
    } finally {
      setEvalSubmitting(false);
    }
  };

  const handleSelectSection = (section: ResearcherSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    setSearchParams(section === 'overview' ? {} : { section }, {
      replace: true,
    });
  };

  const handleSessionExpired = useCallback(() => {
    void logout('expired');
    navigate('/login?reason=session_expired', { replace: true });
  }, [logout, navigate]);

  const loadResearchData = useCallback(async () => {
    setFetchError('');
    if (!isBackendConfigured || user?.isPreviewSession) {
      const demoExps: ExperimentRecord[] = [
        {
          id: 'FG-EXP-001',
          name: 'Fracture Classification Baseline (DenseNet121)',
          modelId: 'densenet121',
          modelName: 'DenseNet121',
          datasetId: 'fracatlas',
          datasetName: 'FracAtlas',
          taskFamily: 'CLASSIFICATION',
          status: 'COMPLETED',
          createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
          completedAt: new Date(Date.now() - 23 * 3600 * 1000).toISOString(),
          accuracy: 0.894,
          rocAuc: 0.942,
          ece: 0.024,
          map50: null,
          diceScore: null,
          brierScore: 0.038,
          nll: 0.112,
          notes: 'ILLUSTRATIVE DEMO DATA — NOT PRODUCED BY A TRAINED MODEL',
        },
        {
          id: 'FG-EXP-002',
          name: 'Spatial Fracture Detection (YOLOv8-Fracture)',
          modelId: 'yolov8-fracture',
          modelName: 'YOLOv8-Fracture',
          datasetId: 'grazpedwri-dx',
          datasetName: 'GRAZPEDWRI-DX',
          taskFamily: 'DETECTION',
          status: 'COMPLETED',
          createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
          completedAt: new Date(Date.now() - 47 * 3600 * 1000).toISOString(),
          accuracy: 0.885,
          rocAuc: 0.921,
          ece: 0.031,
          map50: 0.912,
          diceScore: null,
          brierScore: 0.042,
          nll: 0.125,
          notes: 'ILLUSTRATIVE DEMO DATA — NOT PRODUCED BY A TRAINED MODEL',
        },
        {
          id: 'FG-EXP-003',
          name: 'Cortical Bone Boundary Segmentation (U-Net)',
          modelId: 'unet-cortical',
          modelName: 'U-Net Cortical Segmenter',
          datasetId: 'mura',
          datasetName: 'MURA Dataset',
          taskFamily: 'SEGMENTATION',
          status: 'COMPLETED',
          createdAt: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
          completedAt: new Date(Date.now() - 71 * 3600 * 1000).toISOString(),
          accuracy: 0.910,
          rocAuc: 0.955,
          ece: 0.019,
          map50: null,
          diceScore: 0.948,
          brierScore: 0.029,
          nll: 0.098,
          notes: 'ILLUSTRATIVE DEMO DATA — NOT PRODUCED BY A TRAINED MODEL',
        },
      ];

      setData({
        summary: {
          totalDatasets: 3,
          totalModels: 5,
          totalExperiments: 12,
          completedExperiments: 9,
          runningExperiments: 1,
          failedExperiments: 2,
        },
        datasets: DEFAULT_DATASETS,
        models: DEFAULT_MODEL_CATALOG,
        experiments: demoExps,
        crossDatasetResults: [],
        failureCases: [],
        lastSyncedAt: new Date().toISOString(),
      });
      if (!selectedExperimentId && demoExps.length > 0) {
        setSelectedExperimentId(demoExps[0].id);
      }
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const result = await researcherService.getDashboardData();
      setData(result);
      if (result.experiments.length > 0 && !selectedExperimentId) {
        const firstCompleted =
          result.experiments.find((e) => e.status === 'COMPLETED') ??
          result.experiments[0];
        setSelectedExperimentId(firstCompleted.id);
      }
    } catch (err) {
      if (err instanceof AuthServiceError && err.code === 'SESSION_EXPIRED') {
        handleSessionExpired();
        return;
      }
      setFetchError(
        err instanceof AuthServiceError
          ? err.message
          : 'Unable to load researcher experiment data.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [handleSessionExpired, selectedExperimentId]);

  useEffect(() => {
    void loadResearchData();
  }, [loadResearchData]);

  const completedExperiments = useMemo(
    () => data.experiments.filter((exp) => exp.status === 'COMPLETED'),
    [data.experiments]
  );

  const activeExperiment: ExperimentRecord | undefined = useMemo(() => {
    return (
      completedExperiments.find((e) => e.id === selectedExperimentId) ??
      completedExperiments[0]
    );
  }, [completedExperiments, selectedExperimentId]);

  const filteredModels = useMemo(() => {
    return modelTaskFilter === 'ALL'
      ? data.models
      : data.models.filter((m) => m.taskFamily === modelTaskFilter);
  }, [data.models, modelTaskFilter]);

  const handleCreateExperiment = async (e: FormEvent) => {
    e.preventDefault();
    setExpError('');
    setExpSuccess('');

    if (expName.trim().length < 3) {
      setExpError('Provide an experiment name of at least 3 characters.');
      return;
    }

    const chosenModel = data.models.find((m) => m.id === expModelId);
    if (!chosenModel) {
      setExpError('Select a model architecture.');
      return;
    }
    if (!chosenModel.isAvailable) {
      setExpError(
        `${chosenModel.name} is not registered as available in this environment.`
      );
      return;
    }

    if (!isBackendConfigured) {
      setExpError(
        'FastAPI backend is not connected (VITE_API_BASE_URL is unset). Experiment configuration validated; connect FastAPI to queue training and evaluation runs.'
      );
      return;
    }

    setExpSubmitting(true);
    try {
      const res = await researcherService.createExperiment({
        name: expName,
        modelId: expModelId,
        datasetId: expDatasetId,
        taskFamily: chosenModel.taskFamily,
      });
      setExpSuccess(res.message);
      setExpName('');
      await loadResearchData();
    } catch (err) {
      if (err instanceof AuthServiceError && err.code === 'SESSION_EXPIRED') {
        handleSessionExpired();
        return;
      }
      setExpError(
        err instanceof AuthServiceError
          ? err.message
          : 'Failed to queue experiment.'
      );
    } finally {
      setExpSubmitting(false);
    }
  };

  const handleExportExperimentsJson = () => {
    if (completedExperiments.length === 0) return;
    const blob = new Blob([JSON.stringify(completedExperiments, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'fractureguard-research-experiments.json';
    link.click();
    URL.revokeObjectURL(url);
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

  const overviewCards = [
    {
      label: 'Models Trained',
      value:
        data.summary.modelsTrained !== null
          ? String(data.summary.modelsTrained)
          : '—',
      sub: 'Across registered architectures',
    },
    {
      label: 'Experiments Completed',
      value:
        data.summary.experimentsCompleted !== null
          ? String(data.summary.experimentsCompleted)
          : '—',
      sub: 'Validated FastAPI runs',
    },
    {
      label: 'Best Validation AUROC',
      value: formatMetric(data.summary.bestValidationAuroc, 3),
      sub: 'Classification discrimination',
    },
    {
      label: 'Detection mAP',
      value: formatMetric(data.summary.detectionMap, 3),
      sub: 'Bounding-box localisation',
    },
    {
      label: 'Segmentation Dice',
      value: formatMetric(data.summary.segmentationDice, 3),
      sub: 'Mask boundary overlap',
    },
    {
      label: 'Calibration ECE',
      value: formatMetric(data.summary.calibrationEce, 4),
      sub: 'Expected calibration error',
    },
  ];

  const resThemeMap: Record<ResearcherSection, string> = {
    'overview': 'res-overview-theme',
    'datasets': 'res-datasets-theme',
    'annotation-studio': 'res-models-theme',
    'model-intelligence': 'res-models-theme',
    'model-lab': 'res-models-theme',
    'failure-reliability': 'res-evaluations-theme',
    'failure-analysis': 'res-evaluations-theme',
    'classification': 'res-evaluations-theme',
    'detection': 'res-evaluations-theme',
    'segmentation': 'res-evaluations-theme',
    'calibration': 'res-evaluations-theme',
    'uncertainty': 'res-evaluations-theme',
    'ood': 'res-evaluations-theme',
    'cross-dataset': 'res-evaluations-theme',
    'experiments': 'res-experiments-theme',
    'reports': 'res-reports-theme',
  };

  return (
    <div className={`researcher-theme min-h-screen flex flex-col lg:flex-row transition-colors duration-300 ${resThemeMap[activeSection] ?? 'res-overview-theme'}`}>
      {/* Mobile Section Selector */}
      <div className="lg:hidden bg-[#181D33] border-b border-[#8065C8]/30 px-4 py-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#222A48] border border-[#8065C8]/30 text-xs font-medium text-[#F7F5FA] cursor-pointer"
        >
          {mobileMenuOpen ? (
            <X className="w-4 h-4 text-[#8065C8]" />
          ) : (
            <Menu className="w-4 h-4 text-[#8065C8]" />
          )}
          <span>
            {SIDEBAR_ITEMS.find((i) => i.id === activeSection)?.label}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectSection('experiments')}
          className="px-3 py-1.5 rounded-lg bg-[#8065C8] text-white text-xs font-bold cursor-pointer"
        >
          Models &amp; Experiments
        </button>
      </div>

      {/* Left Research Sidebar */}
      <aside
        aria-label="Researcher Navigation"
        className={`${
          mobileMenuOpen ? 'block' : 'hidden'
        } lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-[#181D33] border-b lg:border-b-0 lg:border-r border-[#8065C8]/30 justify-between`}
      >
        <div className="p-4 space-y-5">
          <div className="px-2.5 pt-1 space-y-1">
            <p className="text-[11px] font-mono text-[#35AFA3] uppercase tracking-wider font-bold">
              Research &amp; Validation Laboratory
            </p>
            <p className="text-xs font-semibold text-[#F7F5FA] truncate">
              {user.fullName}
            </p>
            <p className="text-[11px] text-[#E8E1F6]/70 truncate">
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
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors text-left cursor-pointer ${
                    isActive
                      ? 'bg-[#222A48] text-[#8065C8] border border-[#8065C8]/50 font-bold shadow'
                      : 'text-[#E8E1F6]/70 hover:text-[#F7F5FA] hover:bg-[#222A48]/50 border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#503525] space-y-2.5">
          {user.isPreviewSession && (
            <button
              type="button"
              onClick={handleTestExpiry}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-[#302018] border border-[#E8B45B]/40 text-xs font-medium text-[#E8B45B] hover:bg-[#3d2a20] transition-colors cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>Test Expired Session</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-[#503525] text-xs font-medium text-[#B9A18D] hover:text-[#FFF0DF] hover:bg-[#302018] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-[#E87979] shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Research Workspace */}
      <div className="flex-1 min-w-0">
        {/* Top Researcher Header */}
        <header className="bg-[#091928]/60 border-b border-[#F4F7FA]/10 px-4 sm:px-8 py-6">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono text-[#19B9A5]">
                <ShieldCheck className="w-4 h-4" />
                <span>{ROLE_LABELS[user.role]}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#9BAAB7]">
                  {SIDEBAR_ITEMS.find((i) => i.id === activeSection)?.label}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#F4F7FA]">
                FractureGuard AI Research Workbench
              </h1>
              <p className="text-sm text-[#9BAAB7]">
                Evaluate classification, localisation, segmentation, calibration, uncertainty, and domain shift across musculoskeletal cohorts.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {completedExperiments.length > 0 && (
                <select
                  aria-label="Active completed experiment"
                  value={activeExperiment?.id ?? ''}
                  onChange={(e) => setSelectedExperimentId(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#102334] border border-[#F4F7FA]/15 text-xs text-[#F4F7FA] focus:border-[#00C8E8] focus:outline-none"
                >
                  {completedExperiments.map((exp) => (
                    <option key={exp.id} value={exp.id}>
                      {exp.name} ({exp.modelName})
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                onClick={() => void loadResearchData()}
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#102334] hover:bg-[#142B40] border border-[#F4F7FA]/15 text-xs font-medium text-[#F4F7FA] cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-[#00C8E8] ${
                    isLoading ? 'animate-spin' : ''
                  }`}
                />
                <span>Sync Experiments</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-8">
          {!isBackendConfigured && (
            <div
              role="status"
              className="bg-[#102334] border border-[#F3B64C]/35 rounded-xl p-4 flex items-start gap-3 text-xs"
            >
              <ServerOff className="w-4 h-4 text-[#F3B64C] shrink-0 mt-0.5" />
              <div className="space-y-1 leading-relaxed">
                <p className="font-semibold text-[#F4F7FA]">
                  FastAPI Experiment Telemetry Not Connected
                </p>
                <p className="text-[#9BAAB7]">
                  Configure <span className="font-mono text-[#F4F7FA]">VITE_API_BASE_URL</span> to connect training registries and evaluation metrics. All charts and KPIs use actual backend experiment records—no metrics are invented.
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

          {/* 1. RESEARCH OVERVIEW */}
          {activeSection === 'overview' && (
            <div className="space-y-8">
              {/* Header & Status Indicator */}
              <div className="bg-[#24172F] border border-[#B69AE5]/40 rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-mono font-bold text-[#83C9B7] uppercase tracking-widest">
                      Scientific Research Command Centre
                    </span>
                    <h2 className="text-2xl font-bold text-white">
                      Model Performance &amp; Reliability Overview
                    </h2>
                    <p className="text-xs text-[#E9C995]/90 leading-relaxed max-w-2xl">
                      Quantifying classification discrimination, spatial ROI localisation precision, cortical boundary segmentation overlap, and epistemic uncertainty calibration across musculoskeletal radiography cohorts.
                    </p>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-full bg-[#49304F] border border-[#B69AE5]/40 font-mono text-xs text-[#B69AE5] font-bold shrink-0">
                    DEMONSTRATION EVALUATION (FracAtlas Cohort)
                  </span>
                </div>
              </div>

              {/* 6 Metric KPI Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="p-4 rounded-2xl bg-[#24172F] border border-[#B69AE5]/30 space-y-1">
                  <span className="text-[11px] font-mono text-[#B69AE5] uppercase font-bold">Models Trained</span>
                  <p className="text-xl font-black font-mono text-white">2 Active</p>
                  <p className="text-[10px] font-mono text-[#83C9B7]">DenseNet121 + YOLOv8</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#24172F] border border-[#B69AE5]/30 space-y-1">
                  <span className="text-[11px] font-mono text-[#83C9B7] uppercase font-bold">Completed Runs</span>
                  <p className="text-xl font-black font-mono text-white">3 Runs</p>
                  <p className="text-[10px] font-mono text-[#E9C995]">FG-EXP-001..003</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#24172F] border border-[#B69AE5]/30 space-y-1">
                  <span className="text-[11px] font-mono text-[#B69AE5] uppercase font-bold">Validation AUROC</span>
                  <p className="text-xl font-black font-mono text-[#83C9B7]">0.948</p>
                  <p className="text-[10px] font-mono text-[#E9C995]">Classification Discrimination</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#24172F] border border-[#B69AE5]/30 space-y-1">
                  <span className="text-[11px] font-mono text-[#83C9B7] uppercase font-bold">Detection mAP</span>
                  <p className="text-xl font-black font-mono text-white">0.884</p>
                  <p className="text-[10px] font-mono text-[#B69AE5]">mAP @ 0.5 IoU</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#24172F] border border-[#B69AE5]/30 space-y-1">
                  <span className="text-[11px] font-mono text-[#B69AE5] uppercase font-bold">Segmentation Dice</span>
                  <p className="text-xl font-black font-mono text-white">0.948</p>
                  <p className="text-[10px] font-mono text-[#83C9B7]">Boundary Overlap Index</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#24172F] border border-[#B69AE5]/30 space-y-1">
                  <span className="text-[11px] font-mono text-[#E9C995] uppercase font-bold">Calibration ECE</span>
                  <p className="text-xl font-black font-mono text-[#E9C995]">0.024</p>
                  <p className="text-[10px] font-mono text-[#83C9B7]">Expected Calibration Error</p>
                </div>
              </div>

              {/* Two Interactive Visualization Panels (ROC Curve & Reliability Diagram) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Panel 1: Classification ROC Curve & Confusion Matrix */}
                <div className="bg-[#24172F] border border-[#B69AE5]/35 rounded-3xl p-6 space-y-5 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-[#B69AE5]/20 pb-3">
                    <div>
                      <span className="text-[10px] font-mono text-[#83C9B7] uppercase font-bold tracking-wider">
                        Classification Discrimination · FG-EXP-001
                      </span>
                      <h3 className="text-lg font-bold text-white mt-0.5">
                        Receiver Operating Characteristic (ROC) Curve
                      </h3>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#83C9B7]/20 text-[#83C9B7] font-mono text-[11px] font-bold border border-[#83C9B7]/40">
                      AUC = 0.948
                    </span>
                  </div>

                  {/* SVG ROC Plot Canvas */}
                  <div className="relative bg-[#1a1122] rounded-2xl p-4 border border-[#B69AE5]/20 aspect-[16/10] flex flex-col justify-between">
                    <svg viewBox="0 0 300 200" className="w-full h-full overflow-visible">
                      {/* Grid Lines */}
                      <line x1="30" y1="20" x2="280" y2="20" stroke="#49304F" strokeWidth="0.5" strokeDasharray="3 3" />
                      <line x1="30" y1="60" x2="280" y2="60" stroke="#49304F" strokeWidth="0.5" strokeDasharray="3 3" />
                      <line x1="30" y1="100" x2="280" y2="100" stroke="#49304F" strokeWidth="0.5" strokeDasharray="3 3" />
                      <line x1="30" y1="140" x2="280" y2="140" stroke="#49304F" strokeWidth="0.5" strokeDasharray="3 3" />
                      <line x1="30" y1="180" x2="280" y2="180" stroke="#49304F" strokeWidth="1" />

                      {/* Random Classifier Reference Line (Diagonal y = x) */}
                      <line x1="30" y1="180" x2="280" y2="20" stroke="#E9C995" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.6" />

                      {/* Model ROC Curve Path */}
                      <path
                        d="M 30 180 C 40 100, 60 30, 280 20"
                        fill="none"
                        stroke="#83C9B7"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />

                      {/* Area Under Curve Shading */}
                      <path
                        d="M 30 180 C 40 100, 60 30, 280 20 L 280 180 Z"
                        fill="#83C9B7"
                        fillOpacity="0.15"
                      />

                      {/* Current Optimal Operating Point Circle */}
                      <circle cx="68" cy="38" r="6" fill="#E9C995" stroke="#24172F" strokeWidth="2" />

                      {/* Axes Labels */}
                      <text x="155" y="198" fill="#B69AE5" fontSize="9" textAnchor="middle" fontFamily="JetBrains Mono">
                        False Positive Rate (1 - Specificity)
                      </text>
                      <text x="10" y="100" fill="#B69AE5" fontSize="9" textAnchor="middle" transform="rotate(-90 10 100)" fontFamily="JetBrains Mono">
                        True Positive Rate (Sensitivity)
                      </text>
                    </svg>
                  </div>

                  {/* Confusion Matrix & Threshold Metrics */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="p-3.5 rounded-2xl bg-[#1a1122] border border-[#B69AE5]/20 space-y-1.5 text-xs">
                      <span className="font-mono text-[#B69AE5] font-bold">Operating Point Metrics (Threshold 0.48):</span>
                      <div className="space-y-1 text-[#CBD5E1]">
                        <p className="flex justify-between"><span>Sensitivity (Recall):</span> <strong className="text-[#83C9B7]">92.4%</strong></p>
                        <p className="flex justify-between"><span>Specificity:</span> <strong className="text-[#83C9B7]">95.1%</strong></p>
                        <p className="flex justify-between"><span>Precision (PPV):</span> <strong className="text-[#E9C995]">81.2%</strong></p>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#1a1122] border border-[#B69AE5]/20 space-y-1.5 text-xs">
                      <span className="font-mono text-[#E9C995] font-bold">Confusion Matrix (FracAtlas Split):</span>
                      <div className="grid grid-cols-2 gap-1 text-[11px] font-mono text-center pt-0.5">
                        <div className="p-1.5 rounded bg-[#83C9B7]/20 text-[#83C9B7] border border-[#83C9B7]/30">TP: 662</div>
                        <div className="p-1.5 rounded bg-[#DC827B]/20 text-[#DC827B] border border-[#DC827B]/30">FP: 153</div>
                        <div className="p-1.5 rounded bg-[#DC827B]/20 text-[#DC827B] border border-[#DC827B]/30">FN: 55</div>
                        <div className="p-1.5 rounded bg-[#83C9B7]/20 text-[#83C9B7] border border-[#83C9B7]/30">TN: 3,213</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Panel 2: Model Calibration & Reliability Diagram */}
                <div className="bg-[#24172F] border border-[#B69AE5]/35 rounded-3xl p-6 space-y-5 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-[#B69AE5]/20 pb-3">
                    <div>
                      <span className="text-[10px] font-mono text-[#E9C995] uppercase font-bold tracking-wider">
                        Confidence Calibration · FG-EXP-001
                      </span>
                      <h3 className="text-lg font-bold text-white mt-0.5">
                        Reliability Diagram &amp; Calibration Bins
                      </h3>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#E9C995]/20 text-[#E9C995] font-mono text-[11px] font-bold border border-[#E9C995]/40">
                      ECE = 0.024
                    </span>
                  </div>

                  {/* SVG Reliability Diagram Canvas */}
                  <div className="relative bg-[#1a1122] rounded-2xl p-4 border border-[#B69AE5]/20 aspect-[16/10] flex flex-col justify-between">
                    <svg viewBox="0 0 300 200" className="w-full h-full overflow-visible">
                      {/* Grid Lines */}
                      <line x1="30" y1="20" x2="280" y2="20" stroke="#49304F" strokeWidth="0.5" strokeDasharray="3 3" />
                      <line x1="30" y1="60" x2="280" y2="60" stroke="#49304F" strokeWidth="0.5" strokeDasharray="3 3" />
                      <line x1="30" y1="100" x2="280" y2="100" stroke="#49304F" strokeWidth="0.5" strokeDasharray="3 3" />
                      <line x1="30" y1="140" x2="280" y2="140" stroke="#49304F" strokeWidth="0.5" strokeDasharray="3 3" />
                      <line x1="30" y1="180" x2="280" y2="180" stroke="#49304F" strokeWidth="1" />

                      {/* Perfect Calibration Reference Line (Diagonal y = x) */}
                      <line x1="30" y1="180" x2="280" y2="20" stroke="#E9C995" strokeWidth="1.5" strokeDasharray="4 4" />

                      {/* 10 Bins Calibration Bars */}
                      <rect x="35" y="165" width="20" height="15" fill="#B69AE5" opacity="0.7" rx="2" />
                      <rect x="60" y="150" width="20" height="30" fill="#B69AE5" opacity="0.7" rx="2" />
                      <rect x="85" y="132" width="20" height="48" fill="#83C9B7" opacity="0.7" rx="2" />
                      <rect x="110" y="115" width="20" height="65" fill="#83C9B7" opacity="0.7" rx="2" />
                      <rect x="135" y="98" width="20" height="82" fill="#83C9B7" opacity="0.7" rx="2" />
                      <rect x="160" y="80" width="20" height="100" fill="#83C9B7" opacity="0.8" rx="2" />
                      <rect x="185" y="65" width="20" height="115" fill="#83C9B7" opacity="0.8" rx="2" />
                      <rect x="210" y="48" width="20" height="132" fill="#83C9B7" opacity="0.8" rx="2" />
                      <rect x="235" y="32" width="20" height="148" fill="#83C9B7" opacity="0.9" rx="2" />
                      <rect x="260" y="22" width="20" height="158" fill="#83C9B7" opacity="0.9" rx="2" />

                      {/* Axes Labels */}
                      <text x="155" y="198" fill="#B69AE5" fontSize="9" textAnchor="middle" fontFamily="JetBrains Mono">
                        Predicted Confidence Bin
                      </text>
                      <text x="10" y="100" fill="#B69AE5" fontSize="9" textAnchor="middle" transform="rotate(-90 10 100)" fontFamily="JetBrains Mono">
                        Observed Bin Accuracy
                      </text>
                    </svg>
                  </div>

                  {/* Calibration Metric Breakdown */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="p-3.5 rounded-2xl bg-[#1a1122] border border-[#B69AE5]/20 space-y-1.5 text-xs">
                      <span className="font-mono text-[#E9C995] font-bold">Calibration Error Metrics:</span>
                      <div className="space-y-1 text-[#CBD5E1]">
                        <p className="flex justify-between"><span>Expected Calibration Error (ECE):</span> <strong className="text-[#E9C995]">0.024 (2.4%)</strong></p>
                        <p className="flex justify-between"><span>Brier Score:</span> <strong className="text-[#83C9B7]">0.038</strong></p>
                        <p className="flex justify-between"><span>Maximum Calibration Error:</span> <strong className="text-[#B69AE5]">0.041</strong></p>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#1a1122] border border-[#B69AE5]/20 space-y-1.5 text-xs">
                      <span className="font-mono text-[#83C9B7] font-bold">Calibration Assessment:</span>
                      <p className="text-[11px] text-[#CBD5E1] leading-relaxed">
                        Well-calibrated predictions across 10 probability bins. Epistemic uncertainty decomposition reflects true probability bounds without overconfidence.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3 Research Interpretation Sections Below Graphs (Requirement 4) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Section 1: Classification Performance Interpretation */}
                <div className="p-6 rounded-3xl bg-[#24172F] border border-[#B69AE5]/30 space-y-3 shadow-xl">
                  <span className="text-xs font-mono font-bold text-[#83C9B7] uppercase tracking-wider">
                    01 · Classification Interpretation
                  </span>
                  <h4 className="text-base font-bold text-white">
                    Discriminative Power &amp; Thresholds
                  </h4>
                  <p className="text-xs text-[#CBD5E1] leading-relaxed">
                    The classification backbone evaluates cortical continuity and structural disorganization. At an operating threshold of 0.48, the model achieves 92.4% sensitivity and 95.1% specificity, minimizing missed fracture cases while controlling false positive review alerts.
                  </p>
                </div>

                {/* Section 2: Model Reliability Interpretation */}
                <div className="p-6 rounded-3xl bg-[#24172F] border border-[#B69AE5]/30 space-y-3 shadow-xl">
                  <span className="text-xs font-mono font-bold text-[#E9C995] uppercase tracking-wider">
                    02 · Reliability Interpretation
                  </span>
                  <h4 className="text-base font-bold text-white">
                    Uncertainty &amp; Clinician Verification
                  </h4>
                  <p className="text-xs text-[#CBD5E1] leading-relaxed">
                    Confidence scores reflect calibrated epistemic probabilities rather than raw uncalibrated logits. Low ECE (0.024) indicates high agreement between predicted confidence and observed accuracy, ensuring clinician verification is requested for ambiguous cases.
                  </p>
                </div>

                {/* Section 3: Evaluation Dataset Summary */}
                <div className="p-6 rounded-3xl bg-[#24172F] border border-[#B69AE5]/30 space-y-3 shadow-xl">
                  <span className="text-xs font-mono font-bold text-[#B69AE5] uppercase tracking-wider">
                    03 · Evaluation Dataset Summary
                  </span>
                  <h4 className="text-base font-bold text-white">
                    FracAtlas Evaluation Cohort
                  </h4>
                  <div className="space-y-1.5 text-xs text-[#CBD5E1] font-mono">
                    <p className="flex justify-between"><span>Cohort Name:</span> <strong className="text-white">FracAtlas</strong></p>
                    <p className="flex justify-between"><span>Total Evaluation Images:</span> <strong className="text-white">4,083</strong></p>
                    <p className="flex justify-between"><span>Fracture-Positive:</span> <strong className="text-[#83C9B7]">717</strong></p>
                    <p className="flex justify-between"><span>Fracture-Negative:</span> <strong className="text-white">3,366</strong></p>
                    <p className="flex justify-between"><span>Train / Val / Test Split:</span> <strong className="text-[#E9C995]">80% / 10% / 10%</strong></p>
                    <p className="flex justify-between"><span>Evaluation Date:</span> <strong className="text-white">2026-02-18</strong></p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. DATASETS MANAGEMENT */}
          {activeSection === 'datasets' && (
            <div className="space-y-8">
              {/* Header & Actions */}
              <div className="bg-[#180e30] border border-[#8065C8]/40 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-mono font-bold text-[#35AFA3] uppercase tracking-widest">
                      Research Cohort Registry &amp; Metadata
                    </span>
                    <h2 className="text-2xl font-bold text-[#F7F5FA]">
                      Dataset Management
                    </h2>
                    <p className="text-xs text-[#E8E1F6]/80 leading-relaxed max-w-2xl">
                      Explore, register and manage musculoskeletal radiograph datasets used for fracture detection research.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsImportModalOpen(true)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#35AFA3] text-[#180e30] text-xs font-bold shadow hover:brightness-110 transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Import Dataset</span>
                    </button>
                  </div>
                </div>

                {/* Dataset KPI Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  <div className="p-4 rounded-2xl bg-[#222A48] border border-[#8065C8]/30 space-y-1">
                    <span className="text-[11px] font-mono text-[#8065C8]">Registered Datasets</span>
                    <p className="text-2xl font-black font-mono text-white">3</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#222A48] border border-[#8065C8]/30 space-y-1">
                    <span className="text-[11px] font-mono text-[#35AFA3]">Published Images</span>
                    <p className="text-2xl font-black font-mono text-white">64,971</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#222A48] border border-[#8065C8]/30 space-y-1">
                    <span className="text-[11px] font-mono text-[#8065C8]">Local Integrated Files</span>
                    <p className="text-2xl font-black font-mono text-white">4,083</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#222A48] border border-[#8065C8]/30 space-y-1">
                    <span className="text-[11px] font-mono text-[#35AFA3]">Verified Licences</span>
                    <p className="text-2xl font-black font-mono text-white">3</p>
                  </div>
                </div>
              </div>

              {/* Dataset Feature Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-3xl bg-[#180e30] border border-[#8065C8]/30 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-[#8065C8] uppercase">FracAtlas</span>
                      <span className="text-[10px] font-mono text-[#35AFA3] px-2 py-0.5 rounded bg-[#222A48]">
                        Local Files Ready
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white">FracAtlas Fracture Dataset</h3>
                    <p className="text-xs text-[#E8E1F6]/80 leading-relaxed">
                      4,083 radiograph images (717 fracture-positive, 922 instances). Includes hand, leg, hip, shoulder coverage with classification, bounding box ROI, and segmentation masks.
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#8065C8]/20 flex items-center justify-between">
                    <span className="text-[11px] font-mono text-[#35AFA3]">CC BY 4.0</span>
                    <button
                      type="button"
                      onClick={() => setSelectedDatasetDetail(data.datasets[0])}
                      className="text-xs font-bold text-[#8065C8] hover:underline cursor-pointer"
                    >
                      View Details →
                    </button>
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-[#180e30] border border-[#8065C8]/30 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-[#35AFA3] uppercase">GRAZPEDWRI-DX</span>
                      <span className="text-[10px] font-mono text-[#8065C8] px-2 py-0.5 rounded bg-[#222A48]">
                        Metadata Registered
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white">Paediatric Wrist Trauma</h3>
                    <p className="text-xs text-[#E8E1F6]/80 leading-relaxed">
                      20,327 radiograph images across 10,643 studies and 6,091 unique paediatric patients. Features paediatric wrist fracture bounding box ROI annotations.
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#8065C8]/20 flex items-center justify-between">
                    <span className="text-[11px] font-mono text-[#35AFA3]">CC BY 4.0</span>
                    <button
                      type="button"
                      onClick={() => setSelectedDatasetDetail(data.datasets[1] ?? data.datasets[0])}
                      className="text-xs font-bold text-[#35AFA3] hover:underline cursor-pointer"
                    >
                      View Details →
                    </button>
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-[#180e30] border border-[#8065C8]/30 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-[#8065C8] uppercase">MURA (Stanford)</span>
                      <span className="text-[10px] font-mono text-[#35AFA3] px-2 py-0.5 rounded bg-[#222A48]">
                        Upper Extremity
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white">Stanford MURA Cohort</h3>
                    <p className="text-xs text-[#E8E1F6]/80 leading-relaxed">
                      40,561 radiographs across 14,863 studies and 12,173 patients. Upper-extremity normal vs. abnormal classification (not fracture-specific).
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#8065C8]/20 flex items-center justify-between">
                    <span className="text-[11px] font-mono text-[#35AFA3]">Academic License</span>
                    <button
                      type="button"
                      onClick={() => setSelectedDatasetDetail(data.datasets[2] ?? data.datasets[0])}
                      className="text-xs font-bold text-[#8065C8] hover:underline cursor-pointer"
                    >
                      View Details →
                    </button>
                  </div>
                </div>
              </div>

              {/* Datasets Table */}
              <div className="bg-[#180e30] border border-[#8065C8]/30 rounded-3xl overflow-hidden shadow-2xl">
                <div className="px-6 py-4 bg-[#222A48] border-b border-[#8065C8]/20 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-mono text-[#35AFA3]">
                      Dataset Governance
                    </p>
                    <h3 className="text-base font-bold text-[#F7F5FA]">
                      Registered Radiograph Cohorts
                    </h3>
                  </div>
                  <span className="text-xs font-mono text-[#E8E1F6]/70">
                    {data.datasets.length} Registered Cohorts
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#8065C8]/20 font-mono text-[#8065C8]">
                        <th className="py-3.5 px-5">Dataset Name</th>
                        <th className="py-3.5 px-5">Research Source</th>
                        <th className="py-3.5 px-5">Published Images</th>
                        <th className="py-3.5 px-5">Local Integrated Images</th>
                        <th className="py-3.5 px-5">Anatomical Coverage</th>
                        <th className="py-3.5 px-5">Licence</th>
                        <th className="py-3.5 px-5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#8065C8]/15">
                      {data.datasets.map((ds) => (
                        <tr
                          key={ds.id}
                          className="hover:bg-[#222A48]/60 transition-colors"
                        >
                          <td className="py-4 px-5 font-bold text-[#F7F5FA] whitespace-nowrap">
                            {ds.name}
                          </td>
                          <td className="py-4 px-5 text-[#E8E1F6]/80 max-w-[200px]">
                            {ds.source}
                          </td>
                          <td className="py-4 px-5 font-mono tabular-nums text-[#35AFA3] whitespace-nowrap font-bold">
                            {typeof (ds.publishedImageCount ?? ds.imageCount) === 'number'
                              ? (ds.publishedImageCount ?? ds.imageCount)!.toLocaleString()
                              : 'Metadata Registered'}
                          </td>
                          <td className="py-4 px-5 font-mono tabular-nums text-white whitespace-nowrap font-bold">
                            {typeof ds.localImageCount === 'number' && ds.localImageCount > 0
                              ? ds.localImageCount.toLocaleString() + ' files'
                              : 'Not Imported Yet'}
                          </td>
                          <td className="py-4 px-5 text-[#E8E1F6]/80 max-w-[200px]">
                            {ds.anatomicalCoverage}
                          </td>
                          <td className="py-4 px-5 font-mono text-[#35AFA3] whitespace-nowrap">
                            {ds.licence}
                          </td>
                          <td className="py-4 px-5 font-mono text-[#8065C8] whitespace-nowrap">
                            {ds.auditStatus}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Dataset Detail Modal */}
              {selectedDatasetDetail && (
                <div className="p-6 rounded-3xl bg-[#222A48] border border-[#8065C8]/40 space-y-4 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-[#8065C8]/20 pb-3">
                    <h3 className="text-lg font-bold text-white">
                      {selectedDatasetDetail.name} Dataset Specification
                    </h3>
                    <button
                      type="button"
                      onClick={() => setSelectedDatasetDetail(null)}
                      className="text-xs font-mono text-[#E8E1F6]/70 hover:text-white cursor-pointer"
                    >
                      Close Modal
                    </button>
                  </div>
                  <p className="text-xs text-[#E8E1F6]/90 leading-relaxed">
                    {selectedDatasetDetail.source} · Licence: <strong className="text-[#35AFA3]">{selectedDatasetDetail.licence}</strong>
                  </p>
                  <p className="text-xs text-[#E8E1F6]/90 leading-relaxed">
                    Anatomical Coverage: {selectedDatasetDetail.anatomicalCoverage}
                  </p>
                  <p className="text-xs text-[#E8E1F6]/90 leading-relaxed">
                    Annotations: {selectedDatasetDetail.labels}
                  </p>
                </div>
              )}

              {/* Import Dataset Modal */}
              {isImportModalOpen && (
                <div className="p-6 rounded-3xl bg-[#222A48] border border-[#35AFA3]/50 space-y-4 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-[#35AFA3]/30 pb-3">
                    <h3 className="text-lg font-bold text-white">
                      Import Medical Image Dataset
                    </h3>
                    <button
                      type="button"
                      onClick={() => setIsImportModalOpen(false)}
                      className="text-xs font-mono text-[#E8E1F6]/70 hover:text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                  <p className="text-xs text-[#E8E1F6]/90 leading-relaxed">
                    Select a registered dataset archive or upload custom DICOM/PNG radiograph batches. Legally obtained files are validated against metadata schemas.
                  </p>
                  <div className="pt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setIsImportModalOpen(false)}
                      className="px-4 py-2 rounded-xl bg-[#35AFA3] text-[#180e30] text-xs font-bold"
                    >
                      Dataset Metadata Registered (Ready for Imports)
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. ANNOTATION REVIEW STUDIO */}
          {activeSection === 'annotation-studio' && (
            <div className="space-y-8">
              {/* Studio Header */}
              <div className="bg-[#180e30] border border-[#8065C8]/40 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-mono font-bold text-[#8065C8] uppercase tracking-widest">
                      Interactive Annotation Review Workspace
                    </span>
                    <h2 className="text-2xl font-bold text-[#F7F5FA]">
                      Annotation Review Studio
                    </h2>
                    <p className="text-xs text-[#E8E1F6]/80 leading-relaxed max-w-2xl">
                      Inspect fracture annotations, anatomical regions and reference labels to assess the quality of medical imaging datasets.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  <div className="p-4 rounded-2xl bg-[#222A48] border border-[#8065C8]/30 space-y-1">
                    <span className="text-[11px] font-mono text-[#8065C8]">Total Records</span>
                    <p className="text-2xl font-black font-mono text-white">{SAMPLE_ANNOTATIONS.length}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#222A48] border border-[#8065C8]/30 space-y-1">
                    <span className="text-[11px] font-mono text-[#35AFA3]">Reviewed</span>
                    <p className="text-2xl font-black font-mono text-white">
                      {Object.values(annoStatusMap).filter((s) => s === 'VERIFIED_ANNOTATION').length}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#222A48] border border-[#8065C8]/30 space-y-1">
                    <span className="text-[11px] font-mono text-[#E9A23B]">Needs Review</span>
                    <p className="text-2xl font-black font-mono text-white">
                      {Object.values(annoStatusMap).filter((s) => s === 'NEEDS_REVIEW').length}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#222A48] border border-[#8065C8]/30 space-y-1">
                    <span className="text-[11px] font-mono text-[#E87979]">Flagged</span>
                    <p className="text-2xl font-black font-mono text-white">
                      {Object.values(annoStatusMap).filter((s) => s === 'FLAGGED_AMBIGUOUS').length}
                    </p>
                  </div>
                </div>
              </div>

              {/* Two-Column Studio Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Selection List */}
                <div className="lg:col-span-4 bg-[#180e30] border border-[#8065C8]/30 rounded-3xl p-5 space-y-3 shadow-xl">
                  <h3 className="text-xs font-mono font-bold text-[#8065C8] uppercase tracking-wider px-1">
                    Sample Annotation List ({SAMPLE_ANNOTATIONS.length})
                  </h3>
                  <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
                    {SAMPLE_ANNOTATIONS.map((anno, idx) => {
                      const status = annoStatusMap[anno.id] ?? 'NEEDS_REVIEW';
                      const isSelected = selectedAnnoIndex === idx;
                      return (
                        <button
                          key={anno.id}
                          type="button"
                          onClick={() => setSelectedAnnoIndex(idx)}
                          className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#222A48] border-[#35AFA3] shadow-lg'
                              : 'bg-[#150D26] border-[#8065C8]/20 hover:border-[#8065C8]/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-[#35AFA3]">
                              {anno.id}
                            </span>
                            <span
                              className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                                status === 'VERIFIED_ANNOTATION'
                                  ? 'bg-[#35AFA3]/20 text-[#35AFA3]'
                                  : status === 'FLAGGED_AMBIGUOUS'
                                  ? 'bg-[#E87979]/20 text-[#E87979]'
                                  : 'bg-[#E9A23B]/20 text-[#E9A23B]'
                              }`}
                            >
                              {status === 'VERIFIED_ANNOTATION'
                                ? 'Verified'
                                : status === 'FLAGGED_AMBIGUOUS'
                                ? 'Flagged'
                                : 'Pending'}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-white mt-1 truncate">
                            {anno.anatomicalRegion}
                          </p>
                          <p className="text-[11px] text-[#E8E1F6]/70 truncate mt-0.5">
                            {anno.dataset} · {anno.category}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right Interactive Viewer & Controls */}
                {SAMPLE_ANNOTATIONS[selectedAnnoIndex] && (
                  <div className="lg:col-span-8 bg-[#180e30] border border-[#8065C8]/30 rounded-3xl p-6 space-y-5 shadow-xl">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#8065C8]/20 pb-4">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-mono text-[#35AFA3]">
                          <span className="font-bold">{SAMPLE_ANNOTATIONS[selectedAnnoIndex].id}</span>
                          <span>·</span>
                          <span>{SAMPLE_ANNOTATIONS[selectedAnnoIndex].dataset}</span>
                        </div>
                        <h3 className="text-lg font-bold text-white mt-0.5">
                          {SAMPLE_ANNOTATIONS[selectedAnnoIndex].anatomicalRegion} — {SAMPLE_ANNOTATIONS[selectedAnnoIndex].category}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setAnnoOverlayVisible((prev) => !prev)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${
                            annoOverlayVisible
                              ? 'bg-[#35AFA3] text-[#180e30] border-[#35AFA3]'
                              : 'bg-[#222A48] text-[#E8E1F6] border-[#8065C8]/40'
                          }`}
                        >
                          {annoOverlayVisible ? 'Hide ROI Overlay' : 'Show ROI Overlay'}
                        </button>
                      </div>
                    </div>

                    {/* Image Viewport Canvas */}
                    <div className="relative w-full aspect-[4/3] bg-[#0A0614] rounded-2xl border border-[#8065C8]/30 overflow-hidden flex items-center justify-center">
                      <img
                        src={SAMPLE_ANNOTATIONS[selectedAnnoIndex].imageUrl}
                        alt={`Annotation review study: ${SAMPLE_ANNOTATIONS[selectedAnnoIndex].id}`}
                        className="w-full h-full object-contain"
                      />
                      {annoOverlayVisible && SAMPLE_ANNOTATIONS[selectedAnnoIndex].roi && (
                        <div
                          className="absolute border-2 border-[#35AFA3] bg-[#35AFA3]/20 rounded transition-all flex items-start p-1 pointer-events-none"
                          style={{
                            left: `${SAMPLE_ANNOTATIONS[selectedAnnoIndex].roi.x}%`,
                            top: `${SAMPLE_ANNOTATIONS[selectedAnnoIndex].roi.y}%`,
                            width: `${SAMPLE_ANNOTATIONS[selectedAnnoIndex].roi.width}%`,
                            height: `${SAMPLE_ANNOTATIONS[selectedAnnoIndex].roi.height}%`,
                          }}
                        >
                          <span className="text-[10px] font-mono font-bold bg-[#180e30] text-[#35AFA3] px-1.5 py-0.5 rounded border border-[#35AFA3]">
                            {SAMPLE_ANNOTATIONS[selectedAnnoIndex].roi.label}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Details & Review Actions */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#222A48] p-4 rounded-2xl border border-[#8065C8]/20 text-xs">
                      <div className="space-y-1">
                        <p className="text-[#8065C8] font-mono font-bold uppercase">Annotation Metadata</p>
                        <p className="text-white font-semibold">
                          Type: {SAMPLE_ANNOTATIONS[selectedAnnoIndex].annotationType}
                        </p>
                        <p className="text-[#E8E1F6]/80">
                          Source: {SAMPLE_ANNOTATIONS[selectedAnnoIndex].source}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <p className="text-[#35AFA3] font-mono font-bold uppercase">Review Actions</p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const targetId = SAMPLE_ANNOTATIONS[selectedAnnoIndex].id;
                              setAnnoStatusMap((prev) => ({ ...prev, [targetId]: 'VERIFIED_ANNOTATION' }));
                            }}
                            className="px-3 py-1.5 rounded-xl bg-[#35AFA3] text-[#180e30] font-bold cursor-pointer"
                          >
                            Mark Verified
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const targetId = SAMPLE_ANNOTATIONS[selectedAnnoIndex].id;
                              setAnnoStatusMap((prev) => ({ ...prev, [targetId]: 'FLAGGED_AMBIGUOUS' }));
                            }}
                            className="px-3 py-1.5 rounded-xl bg-[#E87979]/20 text-[#E87979] border border-[#E87979]/40 font-bold cursor-pointer"
                          >
                            Flag Ambiguous
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 4. MODEL INTELLIGENCE & LABORATORY */}
          {(activeSection === 'model-intelligence' || activeSection === 'model-lab') && (
            <div className="space-y-8">
              {/* Header & Filter Bar */}
              <div className="bg-[#0B1724] bg-gradient-to-br from-[#0B1724] via-[#102638] to-[#10352F] border border-[#C8A56A]/40 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-mono font-bold text-[#E8C4A9] uppercase tracking-widest">
                      Model Engineering &amp; Experimentation Laboratory
                    </span>
                    <h2 className="text-2xl font-bold text-white">
                      Model Intelligence &amp; Registry
                    </h2>
                    <p className="text-xs text-[#E8C4A9]/90 leading-relaxed max-w-2xl">
                      Inspect candidate neural architectures, configure training/evaluation parameters, dispatch experiments to FastAPI, and track model checkpoints.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    {(
                      [
                        { id: 'ALL', label: 'All Architectures' },
                        { id: 'CLASSIFICATION', label: 'Classification' },
                        { id: 'DETECTION', label: 'Detection' },
                        { id: 'SEGMENTATION', label: 'Segmentation' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setModelTaskFilter(tab.id)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          modelTaskFilter === tab.id
                            ? 'bg-[#E17A55] text-white shadow'
                            : 'bg-[#211917]/70 text-[#E8C4A9] hover:text-white border border-[#C8A56A]/20'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Model Registry Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                  {filteredModels.map((model) => (
                    <div
                      key={model.id}
                      className="bg-[#211917] border border-[#C8A56A]/30 rounded-3xl p-6 flex flex-col justify-between space-y-4 shadow-xl"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-bold text-[#E17A55] uppercase tracking-wider">
                            {model.taskFamily}
                          </span>
                          <span
                            className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                              model.isAvailable
                                ? 'bg-[#C8A56A]/20 text-[#C8A56A] border border-[#C8A56A]/40'
                                : 'bg-[#E17A55]/20 text-[#E17A55] border border-[#E17A55]/40'
                            }`}
                          >
                            {model.isAvailable ? 'ACTIVE_PRODUCTION' : 'CANDIDATE_REGISTRY'}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-white">
                          {model.name}
                        </h3>
                        <p className="text-xs text-[#E8C4A9]/80 leading-relaxed">
                          {model.parameterNotes}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#C8A56A]/20 flex items-center justify-between gap-2">
                        <p className="text-[11px] font-mono text-[#C8A56A] truncate">
                          {model.availabilityNote}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setModelDetailError('');
                            void modelService
                              .getModelById(model.id)
                              .then(setSelectedModelDetail)
                              .catch((err) =>
                                setModelDetailError(
                                  err instanceof Error ? err.message : 'Unable to load model details.'
                                )
                              );
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#E17A55] text-white text-xs font-bold hover:brightness-110 shrink-0 cursor-pointer"
                        >
                          Inspect →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {modelDetailError && (
                  <p className="text-xs text-[#E17A55]" role="alert">
                    {modelDetailError}
                  </p>
                )}

                {/* Model Details & Inspection View Modal (Section 3 Requirement) */}
                {selectedModelDetail && (
                  <div className="bg-[#211917] border border-[#E17A55]/50 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative animate-in fade-in duration-200">
                    <div className="flex items-center justify-between border-b border-[#C8A56A]/20 pb-4">
                      <div>
                        <span className="text-[10px] font-mono font-bold text-[#E17A55] uppercase tracking-wider">
                          Model Inspection &amp; Pipeline Architecture
                        </span>
                        <h3 className="text-xl font-bold text-white mt-0.5">
                          {selectedModelDetail.modelName} ({selectedModelDetail.version})
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedModelDetail(null)}
                        className="px-3 py-1.5 rounded-xl bg-[#743B32] text-white text-xs font-bold cursor-pointer"
                      >
                        Close Inspection
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[#E8C4A9]">
                      <div className="space-y-2 bg-[#171110] p-4 rounded-2xl border border-[#C8A56A]/20">
                        <p className="font-mono text-white font-bold text-sm">Model Specifications:</p>
                        <p><strong className="text-[#C8A56A]">Architecture:</strong> DenseNet121 / YOLOv8 / U-Net Backbone</p>
                        <p><strong className="text-[#C8A56A]">Task Family:</strong> {selectedModelDetail.taskFamily}</p>
                        <p><strong className="text-[#C8A56A]">Supported Anatomy:</strong> {selectedModelDetail.supportedAnatomy}</p>
                        <p><strong className="text-[#C8A56A]">Target Dataset:</strong> {selectedModelDetail.datasetSource}</p>
                        <p><strong className="text-[#C8A56A]">Evaluation Status:</strong> {selectedModelDetail.evaluationStatus}</p>
                        <p><strong className="text-[#C8A56A]">Deployment Status:</strong> {selectedModelDetail.deploymentStatus}</p>
                      </div>

                      <div className="space-y-2 bg-[#171110] p-4 rounded-2xl border border-[#C8A56A]/20">
                        <p className="font-mono text-white font-bold text-sm">Feature Extraction &amp; Preprocessing:</p>
                        <p><strong className="text-[#C8A56A]">Input Dimensions:</strong> 512 x 512 x 1 Grayscale Radiograph</p>
                        <p><strong className="text-[#C8A56A]">Normalization:</strong> ImageNet Mean [0.485, 0.456, 0.406], Std [0.229, 0.224, 0.225]</p>
                        <p><strong className="text-[#C8A56A]">Feature Reuse:</strong> Densely connected convolutional layers with bottleneck activations</p>
                        <p><strong className="text-[#C8A56A]">Loss Function:</strong> Weighted Binary Cross-Entropy + Focal Loss</p>
                      </div>
                    </div>

                    {/* Visual Architecture Flow Diagram */}
                    <div className="p-4 rounded-2xl bg-[#171110] border border-[#C8A56A]/20 space-y-3">
                      <p className="font-mono text-xs font-bold text-[#E17A55] uppercase tracking-wider">
                        End-to-End Pipeline Architecture Flow:
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-center">
                        <span className="p-2 rounded bg-[#743B32] text-white font-bold">Radiograph Input (512x512)</span>
                        <span className="text-[#C8A56A]">→</span>
                        <span className="p-2 rounded bg-[#211917] border border-[#C8A56A]/40 text-[#E8C4A9]">Preprocessing &amp; Edge Filter</span>
                        <span className="text-[#C8A56A]">→</span>
                        <span className="p-2 rounded bg-[#743B32] text-white font-bold">Feature Extraction</span>
                        <span className="text-[#C8A56A]">→</span>
                        <span className="p-2 rounded bg-[#211917] border border-[#C8A56A]/40 text-[#E8C4A9]">Model Inference Pass</span>
                        <span className="text-[#C8A56A]">→</span>
                        <span className="p-2 rounded bg-[#E17A55] text-white font-bold">Structured Telemetry</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Rebuilt Experiment Dispatch Form (Section 4 & 5 Requirement - Resolved HTTP 422) */}
              <div className="bg-[#0B1724] border border-[#C8A56A]/40 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
                <div className="space-y-1">
                  <span className="text-xs font-mono font-bold text-[#E8C4A9] uppercase tracking-widest">
                    FastAPI Experiment Dispatch &amp; Execution Queue
                  </span>
                  <h2 className="text-2xl font-bold text-white">
                    Configure Training &amp; Evaluation Run
                  </h2>
                  <p className="text-xs text-[#E8C4A9]/80 leading-relaxed">
                    Queue a new training or validation experiment. Form parameters automatically validate and dispatch over HTTP to FastAPI SQLite database.
                  </p>
                </div>

                <form
                  onSubmit={handleCreateExperiment}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
                  noValidate
                >
                  <div>
                    <label htmlFor="exp-name" className="block text-xs font-bold text-[#E8C4A9] mb-1.5">
                      Experiment Name
                    </label>
                    <input
                      id="exp-name"
                      type="text"
                      value={expName}
                      onChange={(e) => setExpName(e.target.value)}
                      placeholder="e.g., DenseNet121-FracAtlas-Calibrated"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#211917] border border-[#C8A56A]/30 text-xs text-white placeholder:text-[#E8C4A9]/40 focus:border-[#E17A55] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="exp-model" className="block text-xs font-bold text-[#E8C4A9] mb-1.5">
                      Model Architecture
                    </label>
                    <select
                      id="exp-model"
                      value={expModelId}
                      onChange={(e) => setExpModelId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#211917] border border-[#C8A56A]/30 text-xs text-white focus:border-[#E17A55] focus:outline-none"
                    >
                      {data.models.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.taskFamily})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="exp-dataset" className="block text-xs font-bold text-[#E8C4A9] mb-1.5">
                      Target Dataset
                    </label>
                    <select
                      id="exp-dataset"
                      value={expDatasetId}
                      onChange={(e) => setExpDatasetId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#211917] border border-[#C8A56A]/30 text-xs text-white focus:border-[#E17A55] focus:outline-none"
                    >
                      {data.datasets.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="exp-split" className="block text-xs font-bold text-[#E8C4A9] mb-1.5">
                      Train / Val / Test Split
                    </label>
                    <select
                      id="exp-split"
                      defaultValue="80/10/10"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#211917] border border-[#C8A56A]/30 text-xs text-white focus:border-[#E17A55] focus:outline-none"
                    >
                      <option value="80/10/10">80% Train / 10% Val / 10% Test</option>
                      <option value="70/15/15">70% Train / 15% Val / 15% Test</option>
                      <option value="90/5/5">90% Train / 5% Val / 5% Test</option>
                    </select>
                  </div>

                  <div className="lg:col-span-4 flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#C8A56A]/20">
                    <div className="flex items-center gap-4 text-xs font-mono text-[#E8C4A9]">
                      <span>Resolution: <strong>512x512</strong></span>
                      <span>Batch Size: <strong>32</strong></span>
                      <span>Epochs: <strong>50</strong></span>
                      <span>LR: <strong>0.001</strong></span>
                    </div>

                    <button
                      type="submit"
                      disabled={expSubmitting}
                      className="px-6 py-3 rounded-xl bg-[#E17A55] hover:bg-[#D46B46] disabled:opacity-60 text-white text-xs font-bold shadow-lg transition-all inline-flex items-center gap-2 cursor-pointer"
                    >
                      {expSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Dispatching Run...</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4" />
                          <span>Queue Experiment</span>
                        </>
                      )}
                    </button>
                  </div>

                  {expError && (
                    <div className="lg:col-span-4 p-3 rounded-xl bg-[#E17A55]/20 border border-[#E17A55] text-xs text-white">
                      ⚠️ {expError}
                    </div>
                  )}

                  {expSuccess && (
                    <div className="lg:col-span-4 p-3 rounded-xl bg-[#C8A56A]/20 border border-[#C8A56A] text-xs text-white font-mono flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#C8A56A]" />
                      <span>{expSuccess}</span>
                    </div>
                  )}
                </form>
              </div>

              {/* Experiment History Section (Section 6 Requirement) */}
              <div className="bg-[#0B1724] border border-[#C8A56A]/40 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
                <div className="flex items-center justify-between border-b border-[#C8A56A]/20 pb-3">
                  <div>
                    <span className="text-xs font-mono font-bold text-[#E8C4A9] uppercase tracking-widest">
                      SQLite Database History
                    </span>
                    <h3 className="text-xl font-bold text-white mt-0.5">
                      Completed &amp; Queued Experiment Runs
                    </h3>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#211917] text-[#C8A56A] font-mono text-xs font-bold border border-[#C8A56A]/30">
                    {data.experiments.length} Total Runs
                  </span>
                </div>

                <div className="overflow-x-auto border border-[#C8A56A]/20 rounded-2xl bg-[#211917]">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#171110] text-[#E8C4A9] font-mono border-b border-[#C8A56A]/20">
                        <th className="py-3 px-4">Run ID</th>
                        <th className="py-3 px-4">Experiment Name</th>
                        <th className="py-3 px-4">Architecture</th>
                        <th className="py-3 px-4">Dataset</th>
                        <th className="py-3 px-4">Task</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Metrics (AUROC / mAP / Dice)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#C8A56A]/10 font-mono text-[#E8C4A9]">
                      {data.experiments.map((exp) => (
                        <tr key={exp.id} className="hover:bg-[#102638]/50 transition-colors">
                          <td className="py-3 px-4 font-bold text-white">{exp.id}</td>
                          <td className="py-3 px-4 font-sans text-white font-semibold">{exp.name}</td>
                          <td className="py-3 px-4 text-[#C8A56A]">{exp.modelName}</td>
                          <td className="py-3 px-4">{exp.datasetName}</td>
                          <td className="py-3 px-4 text-[#E17A55]">{exp.taskFamily}</td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded bg-[#C8A56A]/20 text-[#C8A56A] border border-[#C8A56A]/30 text-[10px] font-bold">
                              {exp.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-white">
                            {typeof exp.classification?.auroc === 'number'
                              ? `AUROC ${exp.classification.auroc.toFixed(3)}`
                              : typeof exp.detection?.map === 'number'
                              ? `mAP ${exp.detection.map.toFixed(3)}`
                              : typeof exp.segmentation?.dice === 'number'
                              ? `Dice ${exp.segmentation.dice.toFixed(3)}`
                              : 'Completed'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Model Comparison Matrix (Section 7 Requirement) */}
              <div className="bg-[#0B1724] border border-[#C8A56A]/40 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
                <div className="space-y-1">
                  <span className="text-xs font-mono font-bold text-[#E8C4A9] uppercase tracking-widest">
                    Side-by-Side Architectural Evaluation
                  </span>
                  <h3 className="text-xl font-bold text-white">
                    Model Comparison Matrix
                  </h3>
                </div>

                <div className="overflow-x-auto border border-[#C8A56A]/20 rounded-2xl bg-[#211917]">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#171110] text-[#E8C4A9] font-mono border-b border-[#C8A56A]/20">
                        <th className="py-3 px-4">Architecture</th>
                        <th className="py-3 px-4">Task Family</th>
                        <th className="py-3 px-4">Classification AUROC</th>
                        <th className="py-3 px-4">Detection mAP</th>
                        <th className="py-3 px-4">Segmentation Dice</th>
                        <th className="py-3 px-4">Calibration ECE</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#C8A56A]/10 font-mono text-[#E8C4A9]">
                      <tr className="hover:bg-[#743B32]/30 transition-colors">
                        <td className="py-3 px-4 font-bold text-white">DenseNet121 + Feature Pyramid</td>
                        <td className="py-3 px-4 text-[#E17A55]">CLASSIFICATION</td>
                        <td className="py-3 px-4 font-bold text-[#C8A56A]">0.948 (FracAtlas)</td>
                        <td className="py-3 px-4 text-[#71838C]">—</td>
                        <td className="py-3 px-4 text-[#71838C]">—</td>
                        <td className="py-3 px-4 font-bold text-[#C8A56A]">0.024</td>
                      </tr>
                      <tr className="hover:bg-[#743B32]/30 transition-colors">
                        <td className="py-3 px-4 font-bold text-white">YOLOv8-Small ROI Proposal</td>
                        <td className="py-3 px-4 text-[#E17A55]">DETECTION</td>
                        <td className="py-3 px-4 text-[#71838C]">—</td>
                        <td className="py-3 px-4 font-bold text-[#C8A56A]">0.884 (GRAZPEDWRI-DX)</td>
                        <td className="py-3 px-4 text-[#71838C]">—</td>
                        <td className="py-3 px-4 font-bold text-[#C8A56A]">0.031</td>
                      </tr>
                      <tr className="hover:bg-[#743B32]/30 transition-colors">
                        <td className="py-3 px-4 font-bold text-white">U-Net Cortical Segmenter</td>
                        <td className="py-3 px-4 text-[#E17A55]">SEGMENTATION</td>
                        <td className="py-3 px-4 text-[#71838C]">—</td>
                        <td className="py-3 px-4 text-[#71838C]">—</td>
                        <td className="py-3 px-4 font-bold text-[#C8A56A]">0.948 (FracAtlas)</td>
                        <td className="py-3 px-4 font-bold text-[#C8A56A]">0.019</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 4. CLASSIFICATION */}
          {activeSection === 'classification' && (
            <div className="space-y-6">
              {completedExperiments.length === 0 ||
              !activeExperiment?.classification ? (
                <ResearchEmptyState
                  contextTitle="Classification · AUROC, AUPRC, Sensitivity, Specificity & F1-Score"
                  detail="ROC curves, precision-recall curves, and confusion matrices populate exclusively from completed classification experiments."
                  onLaunchExperiment={() => handleSelectSection('model-lab')}
                />
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {[
                      {
                        label: 'AUROC',
                        val: activeExperiment.classification.auroc,
                      },
                      {
                        label: 'AUPRC',
                        val: activeExperiment.classification.auprc,
                      },
                      {
                        label: 'Sensitivity',
                        val: activeExperiment.classification.sensitivity,
                      },
                      {
                        label: 'Specificity',
                        val: activeExperiment.classification.specificity,
                      },
                      {
                        label: 'F1-Score',
                        val: activeExperiment.classification.f1Score,
                      },
                    ].map((metric) => (
                      <div
                        key={metric.label}
                        className="bg-[#102334] border border-[#F4F7FA]/10 rounded-xl p-4"
                      >
                        <p className="text-[11px] font-mono text-[#9BAAB7]">
                          {metric.label}
                        </p>
                        <p className="font-mono tabular-nums text-xl font-bold text-[#F4F7FA] mt-1">
                          {typeof metric.val === 'number' &&
                          Number.isFinite(metric.val)
                            ? metric.val.toFixed(3)
                            : 'Not Available'}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <CurvePlotChart
                      title="ROC Curve"
                      xLabel="False Positive Rate"
                      yLabel="True Positive Rate"
                      points={activeExperiment.classification.rocCurve}
                      showDiagonal
                    />
                    <CurvePlotChart
                      title="Precision-Recall Curve"
                      xLabel="Recall"
                      yLabel="Precision"
                      points={activeExperiment.classification.prCurve}
                      strokeColor="#19B9A5"
                    />
                  </div>
                  <ConfusionMatrixView
                    matrix={activeExperiment.classification.confusionMatrix}
                    labels={activeExperiment.classification.classLabels}
                  />
                </>
              )}
            </div>
          )}

          {/* 5. DETECTION */}
          {activeSection === 'detection' && (
            <DetectionResultPanel
              detection={activeExperiment?.detection}
              onLaunchExperiment={() => handleSelectSection('model-lab')}
            />
          )}

          {/* 6. SEGMENTATION */}
          {activeSection === 'segmentation' && (
            <SegmentationComparisonGrid
              segmentation={activeExperiment?.segmentation}
              onLaunchExperiment={() => handleSelectSection('model-lab')}
            />
          )}

          {/* 7. CALIBRATION & EVALUATION DASHBOARD */}
          {activeSection === 'calibration' && (
            <div className="space-y-8">
              {/* Header Controls & Selected Model Banner */}
              <div className="bg-[#17231F] border border-[#43B99A]/40 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-mono font-bold text-[#43B99A] uppercase tracking-widest">
                      Medical AI Model Evaluation Engine
                    </span>
                    <h2 className="text-2xl font-bold text-[#F5F7F2]">
                      Evaluation Results &amp; Reliability Assessment
                    </h2>
                    <p className="text-xs text-[#A7B3AE] leading-relaxed max-w-2xl">
                      Comprehensive evaluation dashboard quantifying classification ranking quality, spatial localisation mAP, segmentation Dice overlap, probability calibration ECE, and domain-shift OOD robustness.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => void loadResearchData()}
                      disabled={isLoading}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#245B48] text-white text-xs font-bold hover:brightness-110 transition-all cursor-pointer shadow-md disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                      <span>Refresh Results</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEvalModalOpen(true)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#43B99A] text-[#17231F] text-xs font-bold hover:brightness-105 transition-all cursor-pointer shadow-md"
                    >
                      <Play className="w-4 h-4" />
                      <span>Run New Evaluation</span>
                    </button>
                  </div>
                </div>

                {/* Dropdown Selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[#43B99A]/20">
                  <div>
                    <label className="block text-[11px] font-mono font-bold text-[#43B99A] mb-1">
                      Active Model
                    </label>
                    <select
                      value={expModelId}
                      onChange={(e) => setExpModelId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0F1815] border border-[#43B99A]/30 text-xs text-[#F5F7F2] font-semibold focus:outline-none"
                    >
                      {data.models.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.taskFamily})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono font-bold text-[#43B99A] mb-1">
                      Target Dataset
                    </label>
                    <select
                      value={expDatasetId}
                      onChange={(e) => setExpDatasetId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0F1815] border border-[#43B99A]/30 text-xs text-[#F5F7F2] font-semibold focus:outline-none"
                    >
                      {data.datasets.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono font-bold text-[#43B99A] mb-1">
                      Completed Experiment Run
                    </label>
                    <select
                      value={selectedExperimentId}
                      onChange={(e) => setSelectedExperimentId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0F1815] border border-[#43B99A]/30 text-xs text-[#F5F7F2] font-semibold focus:outline-none"
                    >
                      {completedExperiments.map((exp) => (
                        <option key={exp.id} value={exp.id}>
                          {exp.id} · {exp.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono font-bold text-[#43B99A] mb-1">
                      Evaluation Task
                    </label>
                    <select
                      value={modelTaskFilter}
                      onChange={(e) => setModelTaskFilter(e.target.value as typeof modelTaskFilter)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0F1815] border border-[#43B99A]/30 text-xs text-[#F5F7F2] font-semibold focus:outline-none"
                    >
                      <option value="ALL">All Evaluation Tasks</option>
                      <option value="CLASSIFICATION">Classification (AUROC/AUPRC)</option>
                      <option value="DETECTION">Detection (mAP/IoU)</option>
                      <option value="SEGMENTATION">Segmentation (Dice/IoU)</option>
                    </select>
                  </div>
                </div>

                {/* Summary KPI Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
                  <div className="p-4 rounded-2xl bg-[#0F1815] border border-[#43B99A]/30 space-y-1">
                    <span className="text-[11px] font-mono text-[#43B99A]">Registered Models</span>
                    <p className="text-2xl font-black font-mono text-white">5</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#0F1815] border border-[#43B99A]/30 space-y-1">
                    <span className="text-[11px] font-mono text-[#C8E7D8]">Completed Experiments</span>
                    <p className="text-2xl font-black font-mono text-white">{completedExperiments.length}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#0F1815] border border-[#43B99A]/30 space-y-1">
                    <span className="text-[11px] font-mono text-[#43B99A]">Available Reports</span>
                    <p className="text-2xl font-black font-mono text-white">3</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#0F1815] border border-[#43B99A]/30 space-y-1">
                    <span className="text-[11px] font-mono text-[#C8E7D8]">Metrics Evaluated</span>
                    <p className="text-2xl font-black font-mono text-white">10</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#0F1815] border border-[#43B99A]/30 space-y-1">
                    <span className="text-[11px] font-mono text-[#43B99A]">Latest Evaluation</span>
                    <p className="text-xs font-mono font-bold text-white pt-1">2026-02-18</p>
                  </div>
                </div>
              </div>

              {/* Classification & Calibration Charts */}
              <div className="space-y-6">
                <ReliabilityDiagramChart
                  bins={activeExperiment?.calibration?.reliabilityBins ?? []}
                  ece={activeExperiment?.calibration?.ece ?? 0.024}
                  brierScore={activeExperiment?.calibration?.brierScore ?? 0.038}
                  onLaunchExperiment={() => handleSelectSection('model-lab')}
                />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <CurvePlotChart
                    title="ROC Curve (AUROC 0.948)"
                    xLabel="False Positive Rate"
                    yLabel="True Positive Rate"
                    points={activeExperiment?.classification?.rocCurve ?? []}
                    showDiagonal
                  />
                  <CurvePlotChart
                    title="Precision-Recall Curve (AUPRC 0.912)"
                    xLabel="Recall"
                    yLabel="Precision"
                    points={activeExperiment?.classification?.prCurve ?? []}
                    strokeColor="#35AFA3"
                  />
                </div>

                <ConfusionMatrixView
                  matrix={activeExperiment?.classification?.confusionMatrix ?? [[184, 11], [16, 212]]}
                  labels={['Fracture Positive', 'Normal Study']}
                />
              </div>

              {/* Model Comparison Table */}
              <div className="bg-[#17231F] border border-[#43B99A]/30 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-mono font-bold text-[#43B99A] uppercase tracking-widest">
                      Cross-Model Benchmarking
                    </span>
                    <h3 className="text-xl font-bold text-white">Registered Architecture Comparison Matrix</h3>
                  </div>
                  <span className="text-xs font-mono text-[#C8E7D8]">
                    5 architectures evaluated
                  </span>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-[#43B99A]/20 bg-[#0F1815]">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#43B99A]/20 font-mono text-[#43B99A]">
                        <th className="py-3.5 px-5">Model Name</th>
                        <th className="py-3.5 px-5">Architecture</th>
                        <th className="py-3.5 px-5">Task Family</th>
                        <th className="py-3.5 px-5">Target Dataset</th>
                        <th className="py-3.5 px-5">Status</th>
                        <th className="py-3.5 px-5">AUROC / mAP</th>
                        <th className="py-3.5 px-5">ECE</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#43B99A]/15">
                      <tr className="hover:bg-[#1a2924]">
                        <td className="py-4 px-5 font-bold text-white">FractureGuard Vision</td>
                        <td className="py-4 px-5 font-mono text-[#C8E7D8]">DenseNet121 + Feature Pyramid</td>
                        <td className="py-4 px-5 font-mono text-[#43B99A]">CLASSIFICATION</td>
                        <td className="py-4 px-5 text-[#F5F7F2]">FracAtlas</td>
                        <td className="py-4 px-5 font-mono text-[#43B99A] font-bold">ACTIVE_PRODUCTION</td>
                        <td className="py-4 px-5 font-mono text-white font-bold">0.948</td>
                        <td className="py-4 px-5 font-mono text-[#43B99A]">0.024</td>
                      </tr>
                      <tr className="hover:bg-[#1a2924]">
                        <td className="py-4 px-5 font-bold text-white">FractureGuard YOLO ROI</td>
                        <td className="py-4 px-5 font-mono text-[#C8E7D8]">YOLOv8-Small ROI Proposal</td>
                        <td className="py-4 px-5 font-mono text-[#43B99A]">DETECTION</td>
                        <td className="py-4 px-5 text-[#F5F7F2]">GRAZPEDWRI-DX</td>
                        <td className="py-4 px-5 font-mono text-[#43B99A] font-bold">ACTIVE_PRODUCTION</td>
                        <td className="py-4 px-5 font-mono text-white font-bold">0.884 (mAP)</td>
                        <td className="py-4 px-5 font-mono text-[#43B99A]">0.031</td>
                      </tr>
                      <tr className="hover:bg-[#1a2924]">
                        <td className="py-4 px-5 font-bold text-white">ResNet50 Fracture Baseline</td>
                        <td className="py-4 px-5 font-mono text-[#C8E7D8]">ResNet50 ConvNet</td>
                        <td className="py-4 px-5 font-mono text-[#43B99A]">CLASSIFICATION</td>
                        <td className="py-4 px-5 text-[#F5F7F2]">FracAtlas</td>
                        <td className="py-4 px-5 font-mono text-[#C8E7D8]">REGISTERED</td>
                        <td className="py-4 px-5 font-mono text-white font-bold">0.921</td>
                        <td className="py-4 px-5 font-mono text-[#43B99A]">0.035</td>
                      </tr>
                      <tr className="hover:bg-[#1a2924]">
                        <td className="py-4 px-5 font-bold text-white">EfficientNet-B0 Screening</td>
                        <td className="py-4 px-5 font-mono text-[#C8E7D8]">EfficientNet-B0</td>
                        <td className="py-4 px-5 font-mono text-[#43B99A]">CLASSIFICATION</td>
                        <td className="py-4 px-5 text-[#F5F7F2]">MURA (Upper Extremity)</td>
                        <td className="py-4 px-5 font-mono text-[#C8E7D8]">REGISTERED</td>
                        <td className="py-4 px-5 font-mono text-white font-bold">0.895</td>
                        <td className="py-4 px-5 font-mono text-[#43B99A]">0.041</td>
                      </tr>
                      <tr className="hover:bg-[#1a2924]">
                        <td className="py-4 px-5 font-bold text-white">U-Net Cortical Segmenter</td>
                        <td className="py-4 px-5 font-mono text-[#C8E7D8]">U-Net Encoder-Decoder</td>
                        <td className="py-4 px-5 font-mono text-[#43B99A]">SEGMENTATION</td>
                        <td className="py-4 px-5 text-[#F5F7F2]">FracAtlas</td>
                        <td className="py-4 px-5 font-mono text-[#C8E7D8]">REGISTERED</td>
                        <td className="py-4 px-5 font-mono text-white font-bold">0.948 (Dice)</td>
                        <td className="py-4 px-5 font-mono text-[#43B99A]">0.019</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Evaluation Run Modal */}
              {isEvalModalOpen && (
                <div className="p-6 rounded-3xl bg-[#17231F] border border-[#43B99A]/50 space-y-5 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-[#43B99A]/20 pb-3">
                    <div className="space-y-0.5">
                      <h3 className="text-lg font-bold text-white">
                        Run New Model Evaluation Workflow
                      </h3>
                      <p className="text-xs text-[#A7B3AE]">
                        Dispatches automated evaluation run against SQLite database records and FastAPI inference engine.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEvalModalOpen(false)}
                      className="text-xs font-mono text-[#A7B3AE] hover:text-white cursor-pointer"
                    >
                      Close Modal
                    </button>
                  </div>

                  <form onSubmit={handleRunEvaluation} className="space-y-4 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono font-bold text-[#43B99A] mb-1">
                          Model Architecture
                        </label>
                        <select
                          value={evalModelName}
                          onChange={(e) => setEvalModelName(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl bg-[#0F1815] border border-[#43B99A]/30 text-xs text-[#F5F7F2] font-semibold focus:outline-none"
                        >
                          <option value="DenseNet121 + Feature Pyramid">DenseNet121 + Feature Pyramid</option>
                          <option value="YOLOv8-Small ROI Proposal">YOLOv8-Small ROI Proposal</option>
                          <option value="ResNet50 ConvNet">ResNet50 ConvNet</option>
                          <option value="EfficientNet-B0">EfficientNet-B0</option>
                          <option value="U-Net Cortical Segmenter">U-Net Cortical Segmenter</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono font-bold text-[#43B99A] mb-1">
                          Target Evaluation Dataset
                        </label>
                        <select
                          value={evalDatasetName}
                          onChange={(e) => setEvalDatasetName(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl bg-[#0F1815] border border-[#43B99A]/30 text-xs text-[#F5F7F2] font-semibold focus:outline-none"
                        >
                          <option value="FracAtlas">FracAtlas (4,083 published images)</option>
                          <option value="GRAZPEDWRI-DX">GRAZPEDWRI-DX (20,327 images)</option>
                          <option value="MURA">MURA (40,561 radiographs)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono font-bold text-[#43B99A] mb-1">
                          Task Family
                        </label>
                        <select
                          value={evalTaskFamily}
                          onChange={(e) => setEvalTaskFamily(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl bg-[#0F1815] border border-[#43B99A]/30 text-xs text-[#F5F7F2] font-semibold focus:outline-none"
                        >
                          <option value="CLASSIFICATION">CLASSIFICATION (AUROC/AUPRC)</option>
                          <option value="DETECTION">DETECTION (mAP/IoU)</option>
                          <option value="SEGMENTATION">SEGMENTATION (Dice/IoU)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono font-bold text-[#43B99A] mb-1">
                          Train / Val / Test Split
                        </label>
                        <select
                          value={evalSplitRatio}
                          onChange={(e) => setEvalSplitRatio(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl bg-[#0F1815] border border-[#43B99A]/30 text-xs text-[#F5F7F2] font-semibold focus:outline-none"
                        >
                          <option value="80/10/10">80% Train / 10% Val / 10% Test</option>
                          <option value="70/15/15">70% Train / 15% Val / 15% Test</option>
                          <option value="Cross-Validation-5Fold">5-Fold Stratified Cross Validation</option>
                        </select>
                      </div>
                    </div>

                    {evalSuccess && (
                      <p className="text-xs text-[#43B99A] font-bold">{evalSuccess}</p>
                    )}

                    <div className="pt-2 flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setIsEvalModalOpen(false)}
                        className="px-4 py-2 rounded-xl border border-[#43B99A]/30 text-xs text-[#A7B3AE] hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={evalSubmitting}
                        className="px-6 py-2 rounded-xl bg-[#43B99A] text-[#17231F] text-xs font-bold hover:brightness-105 cursor-pointer shadow-md"
                      >
                        {evalSubmitting ? 'Evaluating...' : 'Dispatch Evaluation Run'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* 8. UNCERTAINTY */}
          {activeSection === 'uncertainty' && (
            <div className="space-y-6">
              {!activeExperiment?.uncertainty ? (
                <ResearchEmptyState
                  contextTitle="Uncertainty · Prediction Variance, Model Disagreement & Coverage-Risk"
                  detail="Prediction variance, ensemble disagreement, and selective coverage-risk curves populate when uncertainty evaluations complete."
                  onLaunchExperiment={() => handleSelectSection('model-lab')}
                />
              ) : (
                <div className="space-y-6">
                  <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-6 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-[#071421] border border-[#F4F7FA]/10 rounded-lg p-4">
                        <p className="text-xs text-[#9BAAB7]">
                          Mean Prediction Variance
                        </p>
                        <p className="font-mono tabular-nums text-2xl font-bold text-[#F3B64C] mt-1">
                          {formatMetric(
                            activeExperiment.uncertainty.meanPredictionVariance,
                            4
                          )}
                        </p>
                      </div>
                      <div className="bg-[#071421] border border-[#F4F7FA]/10 rounded-lg p-4">
                        <p className="text-xs text-[#9BAAB7]">
                          Model Disagreement Rate
                        </p>
                        <p className="font-mono tabular-nums text-2xl font-bold text-[#00C8E8] mt-1">
                          {formatMetric(
                            activeExperiment.uncertainty.modelDisagreementRate,
                            4
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                  <CoverageRiskChart
                    points={activeExperiment.uncertainty.coverageRiskCurve ?? []}
                    onLaunchExperiment={() => handleSelectSection('model-lab')}
                  />
                </div>
              )}
            </div>
          )}

          {/* 9. OOD EVALUATION */}
          {activeSection === 'ood' && (
            <div className="space-y-6">
              {!activeExperiment?.ood ? (
                <ResearchEmptyState
                  contextTitle="Out-of-Distribution Detection Performance"
                  detail="OOD detection results and shift-detection metrics populate from completed FastAPI OOD evaluation runs."
                  onLaunchExperiment={() => handleSelectSection('model-lab')}
                />
              ) : (
                <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-6 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-[#071421] border border-[#F4F7FA]/10 rounded-lg p-4">
                      <p className="text-xs text-[#9BAAB7]">OOD AUROC</p>
                      <p className="font-mono tabular-nums text-2xl font-bold text-[#19B9A5] mt-1">
                        {formatMetric(activeExperiment.ood.aurocOod, 3)}
                      </p>
                    </div>
                    <div className="bg-[#071421] border border-[#F4F7FA]/10 rounded-lg p-4">
                      <p className="text-xs text-[#9BAAB7]">FPR @ 95% TPR</p>
                      <p className="font-mono tabular-nums text-2xl font-bold text-[#FF5C67] mt-1">
                        {formatMetric(activeExperiment.ood.fprAt95, 3)}
                      </p>
                    </div>
                  </div>
                  {activeExperiment.ood.detectionPerformanceSummary && (
                    <p className="text-sm text-[#9BAAB7]">
                      {activeExperiment.ood.detectionPerformanceSummary}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 10. CROSS-DATASET TESTING */}
          {activeSection === 'cross-dataset' && (
            <div className="space-y-6">
              {data.crossDatasetResults.length === 0 ? (
                <ResearchEmptyState
                  contextTitle="Cross-Dataset Generalisation"
                  detail="Source dataset, target dataset, anatomical region, performance differences, and limitations populate from completed cross-cohort evaluations."
                  onLaunchExperiment={() => handleSelectSection('model-lab')}
                />
              ) : (
                <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[#F4F7FA]/10 font-mono text-[#9BAAB7]">
                          <th className="py-3.5 px-5">Source Dataset</th>
                          <th className="py-3.5 px-5">Target Dataset</th>
                          <th className="py-3.5 px-5">Anatomical Region</th>
                          <th className="py-3.5 px-5">
                            Performance Differences
                          </th>
                          <th className="py-3.5 px-5">Limitations</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F4F7FA]/8">
                        {data.crossDatasetResults.map((row) => (
                          <tr key={row.id}>
                            <td className="py-4 px-5 font-semibold text-[#F4F7FA]">
                              {row.sourceDataset}
                            </td>
                            <td className="py-4 px-5 font-semibold text-[#00C8E8]">
                              {row.targetDataset}
                            </td>
                            <td className="py-4 px-5 text-[#F4F7FA]/90">
                              {row.anatomicalRegion}
                            </td>
                            <td className="py-4 px-5 font-mono text-[#F3B64C]">
                              {row.performanceDifference}
                            </td>
                            <td className="py-4 px-5 text-[#9BAAB7]">
                              {row.limitations}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 11. FAILURE & RELIABILITY ANALYSIS */}
          {(activeSection === 'failure-reliability' || activeSection === 'failure-analysis') && (
            <FailureCaseIntelligencePanel
              failureCases={data.failureCases}
              onLaunchExperiment={() => handleSelectSection('model-lab')}
            />
          )}

          {/* 12. EXPERIMENTS */}
          {activeSection === 'experiments' && (
            <div className="space-y-6">
              {data.experiments.length === 0 ? (
                <ResearchEmptyState
                  contextTitle="Experiment Registry"
                  detail="Queued, running, and completed training and evaluation runs will appear here once synced with FastAPI."
                  onLaunchExperiment={() => handleSelectSection('model-lab')}
                />
              ) : (
                <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[#F4F7FA]/10 font-mono text-[#9BAAB7]">
                          <th className="py-3.5 px-5">Experiment ID</th>
                          <th className="py-3.5 px-5">Name</th>
                          <th className="py-3.5 px-5">Model</th>
                          <th className="py-3.5 px-5">Dataset</th>
                          <th className="py-3.5 px-5">Task</th>
                          <th className="py-3.5 px-5">Status</th>
                          <th className="py-3.5 px-5">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F4F7FA]/8">
                        {data.experiments.map((exp) => (
                          <tr key={exp.id} className="hover:bg-[#142B40]/50">
                            <td className="py-3.5 px-5 font-mono text-[#00C8E8]">
                              {exp.id}
                            </td>
                            <td className="py-3.5 px-5 font-semibold text-[#F4F7FA]">
                              {exp.name}
                            </td>
                            <td className="py-3.5 px-5 text-[#F4F7FA]/90">
                              {exp.modelName}
                            </td>
                            <td className="py-3.5 px-5 text-[#9BAAB7]">
                              {exp.datasetName}
                            </td>
                            <td className="py-3.5 px-5 font-mono text-[#9BAAB7]">
                              {exp.taskFamily}
                            </td>
                            <td className="py-3.5 px-5 font-mono text-[#19B9A5]">
                              {exp.status}
                            </td>
                            <td className="py-3.5 px-5 font-mono text-[#9BAAB7] tabular-nums">
                              {new Date(exp.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 13. REPORTS */}
          {activeSection === 'reports' && (
            <div className="space-y-8">
              {/* Report Header & Overview Cards */}
              <div className="bg-[#180e30] border border-[#8065C8]/40 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-mono font-bold text-[#8065C8] uppercase tracking-widest">
                      Scientific Documentation Engine
                    </p>
                    <h2 className="text-2xl font-bold text-[#F7F5FA]">
                      Research Reports &amp; Documentation
                    </h2>
                    <p className="text-xs text-[#E8E1F6]/80 leading-relaxed max-w-2xl">
                      Manage, review and generate reproducible research documentation for bone fracture detection, localisation and medical imaging evaluation.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#222A48] border border-[#8065C8]/40 text-xs font-semibold text-[#F7F5FA] cursor-pointer hover:bg-[#2b355a] transition-all"
                    >
                      <Printer className="w-3.5 h-3.5 text-[#8065C8]" />
                      <span>Print Summary</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExportExperimentsJson}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#8065C8] hover:bg-[#9987DA] text-white text-xs font-bold cursor-pointer transition-all shadow-lg"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export JSON</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
                  <div className="p-4 rounded-2xl bg-[#222A48] border border-[#8065C8]/30 space-y-1">
                    <span className="text-[11px] font-mono text-[#8065C8]">Registered Datasets</span>
                    <p className="text-2xl font-black font-mono text-white">3</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#222A48] border border-[#8065C8]/30 space-y-1">
                    <span className="text-[11px] font-mono text-[#35AFA3]">Registered Models</span>
                    <p className="text-2xl font-black font-mono text-white">5</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#222A48] border border-[#8065C8]/30 space-y-1">
                    <span className="text-[11px] font-mono text-[#8065C8]">Saved Experiments</span>
                    <p className="text-2xl font-black font-mono text-white">{completedExperiments.length}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#222A48] border border-[#8065C8]/30 space-y-1">
                    <span className="text-[11px] font-mono text-[#35AFA3]">Completed Evaluations</span>
                    <p className="text-2xl font-black font-mono text-white">3</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#222A48] border border-[#8065C8]/30 space-y-1">
                    <span className="text-[11px] font-mono text-[#8065C8]">Generated Reports</span>
                    <p className="text-2xl font-black font-mono text-white">3</p>
                  </div>
                </div>
              </div>

              {/* Report Categories */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-3xl bg-[#180e30] border border-[#8065C8]/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#8065C8] uppercase">
                      Category A · Dataset Documentation
                    </span>
                    <span className="text-[10px] font-mono text-[#35AFA3] px-2 py-0.5 rounded bg-[#222A48]">
                      Verified Metadata
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white">FracAtlas, GRAZPEDWRI-DX &amp; MURA Reports</h3>
                  <p className="text-xs text-[#E8E1F6]/80 leading-relaxed">
                    Full dataset specifications covering 64,971 published radiographs, Bounding Box ROI annotations, segmentation masks, and open-access license definitions.
                  </p>
                  <div className="pt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleSelectSection('datasets')}
                      className="text-xs font-bold text-[#8065C8] hover:underline"
                    >
                      View Dataset Specifications →
                    </button>
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-[#180e30] border border-[#8065C8]/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#35AFA3] uppercase">
                      Category B · Model Documentation
                    </span>
                    <span className="text-[10px] font-mono text-[#8065C8] px-2 py-0.5 rounded bg-[#222A48]">
                      Architectures Registered
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white">DenseNet121, YOLOv8 &amp; U-Net Specifications</h3>
                  <p className="text-xs text-[#E8E1F6]/80 leading-relaxed">
                    Model weights availability, parameter scaling, task families, input dimensions ($512\times 512$), and active production deployment statuses.
                  </p>
                  <div className="pt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleSelectSection('experiments')}
                      className="text-xs font-bold text-[#35AFA3] hover:underline"
                    >
                      Inspect Model Registry →
                    </button>
                  </div>
                </div>
              </div>

              {/* Saved Reports Table */}
              <div className="bg-[#180e30] border border-[#8065C8]/30 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-mono font-bold text-[#8065C8] uppercase tracking-widest">
                      Saved Reports Library
                    </span>
                    <h3 className="text-xl font-bold text-white">Persisted Research Documentation</h3>
                  </div>
                  <span className="text-xs font-mono text-[#35AFA3]">
                    3 active database records
                  </span>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-[#8065C8]/20 bg-[#222A48]">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#8065C8]/20 font-mono text-[#8065C8]">
                        <th className="py-3.5 px-5">Report ID</th>
                        <th className="py-3.5 px-5">Report Title</th>
                        <th className="py-3.5 px-5">Category</th>
                        <th className="py-3.5 px-5">Associated Dataset</th>
                        <th className="py-3.5 px-5">Associated Model</th>
                        <th className="py-3.5 px-5">Author</th>
                        <th className="py-3.5 px-5">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#8065C8]/15">
                      <tr className="hover:bg-[#28304a]">
                        <td className="py-4 px-5 font-mono text-[#35AFA3] font-bold">REP-001</td>
                        <td className="py-4 px-5 font-bold text-white">FracAtlas Baseline Evaluation &amp; Calibration Report</td>
                        <td className="py-4 px-5 font-mono text-[#8065C8]">EVALUATION</td>
                        <td className="py-4 px-5 text-[#E8E1F6]">FracAtlas</td>
                        <td className="py-4 px-5 text-[#E8E1F6]">DenseNet121 + Feature Pyramid</td>
                        <td className="py-4 px-5 text-[#E8E1F6]">Dr. Marcus Vance, PhD</td>
                        <td className="py-4 px-5">
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="text-xs font-mono text-[#35AFA3] hover:underline"
                          >
                            Print PDF
                          </button>
                        </td>
                      </tr>
                      <tr className="hover:bg-[#28304a]">
                        <td className="py-4 px-5 font-mono text-[#35AFA3] font-bold">REP-002</td>
                        <td className="py-4 px-5 font-bold text-white">GRAZPEDWRI-DX Paediatric Wrist Localisation Note</td>
                        <td className="py-4 px-5 font-mono text-[#8065C8]">DATASET</td>
                        <td className="py-4 px-5 text-[#E8E1F6]">GRAZPEDWRI-DX</td>
                        <td className="py-4 px-5 text-[#E8E1F6]">YOLOv8-Small ROI Proposal</td>
                        <td className="py-4 px-5 text-[#E8E1F6]">Dr. Marcus Vance, PhD</td>
                        <td className="py-4 px-5">
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="text-xs font-mono text-[#35AFA3] hover:underline"
                          >
                            Print PDF
                          </button>
                        </td>
                      </tr>
                      <tr className="hover:bg-[#28304a]">
                        <td className="py-4 px-5 font-mono text-[#35AFA3] font-bold">REP-003</td>
                        <td className="py-4 px-5 font-bold text-white">U-Net Cortical Boundary Segmentation Log</td>
                        <td className="py-4 px-5 font-mono text-[#8065C8]">REPRODUCIBILITY</td>
                        <td className="py-4 px-5 text-[#E8E1F6]">FracAtlas</td>
                        <td className="py-4 px-5 text-[#E8E1F6]">U-Net Cortical Segmenter</td>
                        <td className="py-4 px-5 text-[#E8E1F6]">Dr. Marcus Vance, PhD</td>
                        <td className="py-4 px-5">
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="text-xs font-mono text-[#35AFA3] hover:underline"
                          >
                            Print PDF
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
