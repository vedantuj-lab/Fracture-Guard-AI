export type ModelTaskFamily = 'CLASSIFICATION' | 'DETECTION' | 'SEGMENTATION';

export type ResearcherSection =
  | 'overview'
  | 'datasets'
  | 'annotation-studio'
  | 'model-intelligence'
  | 'failure-reliability'
  | 'experiments'
  | 'model-lab'
  | 'classification'
  | 'detection'
  | 'segmentation'
  | 'calibration'
  | 'uncertainty'
  | 'ood'
  | 'cross-dataset'
  | 'failure-analysis'
  | 'reports';

export type FailureCaseCategory =
  | 'FALSE_POSITIVE'
  | 'FALSE_NEGATIVE'
  | 'MISSED_FRACTURE'
  | 'INCORRECT_LOCALISATION'
  | 'ANATOMICAL_MISCLASSIFICATION'
  | 'MODEL_DISAGREEMENT'
  | 'POOR_IMAGE_QUALITY'
  | 'OUT_OF_DISTRIBUTION';

export const FAILURE_CASE_CATEGORIES: Array<{
  id: FailureCaseCategory;
  label: string;
}> = [
  { id: 'FALSE_POSITIVE', label: 'False Positives' },
  { id: 'FALSE_NEGATIVE', label: 'False Negatives' },
  { id: 'MISSED_FRACTURE', label: 'Missed Fractures' },
  { id: 'INCORRECT_LOCALISATION', label: 'Incorrect Localisation' },
  { id: 'ANATOMICAL_MISCLASSIFICATION', label: 'Anatomical Misclassification' },
  { id: 'MODEL_DISAGREEMENT', label: 'Model Disagreement' },
  { id: 'POOR_IMAGE_QUALITY', label: 'Poor Image Quality' },
  { id: 'OUT_OF_DISTRIBUTION', label: 'Out-of-Distribution Inputs' },
];

export interface DatasetEntry {
  id: string;
  name: string;
  isAuxiliary: boolean;
  source: string;
  version: string;
  imageCount: number | null;
  publishedImageCount?: number | null;
  localImageCount?: number | null;
  anatomicalCoverage: string;
  labels: string;
  licence: string;
  auditStatus: string;
  publicationUrl?: string;
  annotationTypes?: string;
}

export interface ModelArchitectureEntry {
  id: string;
  name: string;
  taskFamily: ModelTaskFamily;
  availabilityNote: string;
  isAvailable: boolean;
  parameterNotes: string;
}

export interface CurvePoint {
  x: number;
  y: number;
}

export interface CoverageRiskPoint {
  coverage: number;
  risk: number;
}

export interface ReliabilityBin {
  confidence: number;
  accuracy: number;
  count: number;
}

export interface ClassificationMetrics {
  auroc: number | null;
  auprc?: number | null;
  sensitivity?: number | null;
  specificity?: number | null;
  f1Score?: number | null;
  rocCurve: CurvePoint[];
  prCurve: CurvePoint[];
  confusionMatrix: number[][] | null;
  classLabels?: string[];
}

export interface DetectionMetrics {
  map: number | null;
  iou: number | null;
  sampleImageUrl?: string;
  boxes: Array<{
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    label: string;
  }>;
}

export interface SegmentationMetrics {
  dice: number | null;
  iou: number | null;
  originalImageUrl?: string;
  groundTruthMaskUrl?: string;
  predictedMaskUrl?: string;
}

export interface CalibrationMetrics {
  ece: number | null;
  brierScore: number | null;
  reliabilityBins: ReliabilityBin[];
  coverageRiskCurve?: CoverageRiskPoint[];
}

export interface UncertaintyMetrics {
  meanPredictionVariance: number | null;
  modelDisagreementRate: number | null;
  distributionSamples: Array<{
    label: string;
    variance: number;
    disagreement: number;
  }>;
  coverageRiskCurve?: CoverageRiskPoint[];
}

export interface OodEvaluationMetrics {
  aurocOod: number | null;
  fprAt95: number | null;
  detectionPerformanceSummary?: string;
  cohortResults: Array<{
    oodDataset: string;
    metricLabel: string;
    score: number;
  }>;
}

export interface CrossDatasetResult {
  id: string;
  sourceDataset: string;
  targetDataset: string;
  anatomicalRegion: string;
  performanceDifference: string;
  limitations: string;
}

export interface FailureCaseRecord {
  id: string;
  experimentId: string;
  category: FailureCaseCategory | string;
  anatomicalRegion: string;
  summary: string;
  originalImageUrl?: string;
  explanationImageUrl?: string;
  groundTruthLabel?: string;
  groundTruthBoxes?: Array<{
    x: number;
    y: number;
    width: number;
    height: number;
    label: string;
  }>;
  predictedLabel?: string;
  predictedBoxes?: Array<{
    x: number;
    y: number;
    width: number;
    height: number;
    label: string;
  }>;
  explanationNote?: string;
  disagreementNote?: string;
}

export interface ExperimentRecord {
  id: string;
  name: string;
  modelId?: string;
  datasetId?: string;
  modelName: string;
  datasetName: string;
  taskFamily: ModelTaskFamily;
  status: 'COMPLETED' | 'RUNNING' | 'FAILED' | 'QUEUED';
  createdAt: string;
  completedAt?: string;
  accuracy?: number;
  rocAuc?: number;
  ece?: number;
  map50?: number | null;
  diceScore?: number | null;
  brierScore?: number | null;
  nll?: number | null;
  notes?: string;
  classification?: ClassificationMetrics;
  detection?: DetectionMetrics;
  segmentation?: SegmentationMetrics;
  calibration?: CalibrationMetrics;
  uncertainty?: UncertaintyMetrics;
  ood?: OodEvaluationMetrics;
}

export interface ResearcherOverviewSummary {
  modelsTrained?: number | null;
  totalModels?: number | null;
  totalDatasets?: number | null;
  totalExperiments?: number | null;
  completedExperiments?: number | null;
  runningExperiments?: number | null;
  failedExperiments?: number | null;
  experimentsCompleted?: number | null;
  bestValidationAuroc?: number | null;
  detectionMap?: number | null;
  segmentationDice?: number | null;
  calibrationEce?: number | null;
}

export interface ResearcherDashboardData {
  summary: ResearcherOverviewSummary;
  datasets: DatasetEntry[];
  models: ModelArchitectureEntry[];
  experiments: ExperimentRecord[];
  crossDatasetResults: CrossDatasetResult[];
  failureCases: FailureCaseRecord[];
  lastSyncedAt: string | null;
}
