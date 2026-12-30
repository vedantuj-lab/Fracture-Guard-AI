export type ProcessingStatus =
  | 'AWAITING_REVIEW'
  | 'COMPLETED'
  | 'PROCESSING'
  | 'FAILED';

export type AttentionReason =
  | 'HIGH_UNCERTAINTY'
  | 'UNSUPPORTED_ANATOMY'
  | 'POOR_IMAGE_QUALITY'
  | 'PROCESSING_FAILURE';

export type AnalysisResultState =
  | 'FRACTURE_SUSPECTED'
  | 'NO_FRACTURE_DETECTED'
  | 'UNCERTAIN_REVIEW_REQUIRED'
  | 'UNSUPPORTED_IMAGE'
  | 'PROCESSING_FAILED';

export type SafetyGateOutcome =
  | 'ANALYSIS_AVAILABLE'
  | 'UNCERTAIN'
  | 'UNSUPPORTED_IMAGE'
  | 'PROCESSING_FAILED';

export type SafetyGateCheckStatus =
  | 'PASSED'
  | 'WARNING'
  | 'FAILED'
  | 'NOT_AVAILABLE';

export interface SafetyGateCheck {
  key:
    | 'imageValidity'
    | 'anatomicalCompatibility'
    | 'imageQuality'
    | 'confidenceCalibration'
    | 'modelDisagreement'
    | 'oodStatus';
  label: string;
  status: SafetyGateCheckStatus;
  detail: string;
  thresholdNote?: string;
}

export interface SafetyGateAssessment {
  outcome: SafetyGateOutcome | null;
  summary?: string;
  checks: SafetyGateCheck[];
}

export interface ReliabilityPassport {
  anatomicalRecognitionStatus: string;
  imageQualityAssessment: string;
  modelAgreement: string;
  calibrationAvailability: string;
  oodAssessment: string;
  localisationAvailability: string;
  uncertaintyAssessment: string;
  modelVersion: string;
  finalAnalysisStatus: string;
}

export interface DetectionBoundingBox {
  id: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  width: number; // percentage 0..100
  height: number; // percentage 0..100
  label: string;
  regionName?: string;
}

export interface SegmentationOverlay {
  maskImageUrl?: string;
  contours?: Array<{
    points: string; // SVG polygon points in 0..100 coordinate space
    label: string;
  }>;
}

export interface GradCamOverlay {
  heatmapImageUrl?: string;
  attributionNote?: string;
}

export interface AnalysisOutputs {
  originalImageUrl?: string;
  detectionAvailable: boolean;
  detectionBoxes: DetectionBoundingBox[];
  segmentationAvailable: boolean;
  segmentation?: SegmentationOverlay;
  gradCamAvailable: boolean;
  gradCam?: GradCamOverlay;
  detectionBoxUrl?: string;
  segmentationMaskUrl?: string;
  gradcamHeatmapUrl?: string;
  roiBox?: { x: number; y: number; width: number; height: number; label: string };
  heatmapIntensity?: number;
}

export interface AnalysisRecord {
  id: string;
  userId?: string;
  patientReferenceId?: string;
  imageUrl?: string;
  fileName: string;
  anatomicalRegion: string;
  viewProjection?: string;
  imageQualityStatus?: string;
  processingStatus: ProcessingStatus;
  createdAt: string;
  updatedAt?: string;
  attentionReason?: AttentionReason | string;
  attentionNote?: string;
  resultState?: AnalysisResultState;
  imageQuality?: string;
  classificationResult?: string;
  predictedProbability?: number | null;
  calibratedProbability?: number | null;
  fractureLikelihoodScore?: number | null;
  confidenceBand?: string;
  epistemicUncertainty?: number | null;
  aleatoricUncertainty?: number | null;
  detectedFractureRegions?: string[];
  uncertaintySummary?: string;
  oodStatus?: string;
  modelAgreement?: string;
  modelName?: string;
  modelVersion?: string;
  humanReviewRecommendation?: string;
  limitations?: string;
  detectionSummary?: string;
  segmentationSummary?: string;
  gradCamSummary?: string;
  reportId?: string;
  clinicianNote?: string;
  findingsSummary?: string;
  reviewStatus?: string;
  reviewNotes?: string;
  safetyGate?: SafetyGateAssessment;
  reliabilityPassport?: ReliabilityPassport;
  outputs?: AnalysisOutputs;
}

export interface DashboardSummary {
  totalAnalyses: number;
  awaitingReview: number;
  completedAnalyses: number;
  processingIssues: number;
}

export interface ProfessionalDashboardData {
  summary: DashboardSummary;
  recentAnalyses: AnalysisRecord[];
  attentionCases: AnalysisRecord[];
  lastSyncedAt: string | null;
}

export interface UploadAnalysisResponse {
  analysis: AnalysisRecord;
  message?: string;
}

export const CLINICAL_REPORT_DISCLAIMER =
  'FractureGuard AI is a research and clinician-support prototype. Its outputs are not a confirmed medical diagnosis and must not replace interpretation by a qualified healthcare professional.';

export const NEGATIVE_RESULT_CAVEAT =
  'A negative model prediction indicates no fracture pattern met threshold within supported scope and does not rule out a fracture.';

export const ATTENTION_REASON_LABELS: Record<AttentionReason, string> = {
  HIGH_UNCERTAINTY: 'High uncertainty',
  UNSUPPORTED_ANATOMY: 'Unsupported anatomy',
  POOR_IMAGE_QUALITY: 'Poor image quality',
  PROCESSING_FAILURE: 'Processing failure',
};

export const PROCESSING_STATUS_LABELS: Record<ProcessingStatus, string> = {
  AWAITING_REVIEW: 'Awaiting Review',
  COMPLETED: 'Completed',
  PROCESSING: 'Processing',
  FAILED: 'Processing Issue',
};

export const RESULT_STATE_LABELS: Record<AnalysisResultState, string> = {
  FRACTURE_SUSPECTED: 'Fracture Suspected.',
  NO_FRACTURE_DETECTED: 'No Fracture Detected Within Supported Scope.',
  UNCERTAIN_REVIEW_REQUIRED: 'Uncertain — Review Required.',
  UNSUPPORTED_IMAGE: 'Unsupported Image.',
  PROCESSING_FAILED: 'Processing Failed.',
};

export const SAFETY_GATE_OUTCOME_LABELS: Record<SafetyGateOutcome, string> = {
  ANALYSIS_AVAILABLE: 'Analysis Available.',
  UNCERTAIN: 'Uncertain.',
  UNSUPPORTED_IMAGE: 'Unsupported Image.',
  PROCESSING_FAILED: 'Processing Failed.',
};
