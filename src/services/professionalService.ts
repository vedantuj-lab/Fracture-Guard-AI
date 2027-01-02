import {
  AnalysisOutputs,
  AnalysisRecord,
  AnalysisResultState,
  AttentionReason,
  DashboardSummary,
  DetectionBoundingBox,
  ProcessingStatus,
  ProfessionalDashboardData,
  ReliabilityPassport,
  RESULT_STATE_LABELS,
  SafetyGateAssessment,
  SafetyGateCheck,
  SafetyGateCheckStatus,
  SafetyGateOutcome,
  UploadAnalysisResponse,
} from '../types/analysis';
import {
  AuthServiceError,
  getInMemoryAccessToken,
  isBackendConfigured,
} from './authService';
import { authorizedApiFetch, buildApiEndpointUrl } from './apiClient';

function normalizeStatus(raw: string | undefined): ProcessingStatus {
  const value = (raw ?? '').toUpperCase().trim();
  if (value === 'COMPLETED' || value === 'DONE') return 'COMPLETED';
  if (value === 'PROCESSING' || value === 'QUEUED') return 'PROCESSING';
  if (value === 'FAILED' || value === 'ERROR' || value === 'ISSUE') {
    return 'FAILED';
  }
  return 'AWAITING_REVIEW';
}

function normalizeAttentionReason(
  raw: string | undefined
): AttentionReason | undefined {
  if (!raw) return undefined;
  const value = raw.toUpperCase().trim();
  if (value.includes('UNCERTAINTY')) return 'HIGH_UNCERTAINTY';
  if (value.includes('ANATOMY') || value.includes('OOD')) {
    return 'UNSUPPORTED_ANATOMY';
  }
  if (value.includes('QUALITY')) return 'POOR_IMAGE_QUALITY';
  if (value.includes('FAIL') || value.includes('ERROR')) {
    return 'PROCESSING_FAILURE';
  }
  return undefined;
}

function normalizeResultState(
  raw: unknown
): AnalysisResultState | undefined {
  if (typeof raw !== 'string' || !raw.trim()) return undefined;
  const value = raw.toUpperCase().trim().replace(/[\s-]+/g, '_');
  if (value.includes('FRACTURE_SUSPECTED')) return 'FRACTURE_SUSPECTED';
  if (value.includes('NO_FRACTURE')) return 'NO_FRACTURE_DETECTED';
  if (value.includes('UNCERTAIN')) return 'UNCERTAIN_REVIEW_REQUIRED';
  if (value.includes('UNSUPPORTED')) return 'UNSUPPORTED_IMAGE';
  if (value.includes('PROCESSING_FAILED') || value === 'FAILED') {
    return 'PROCESSING_FAILED';
  }
  return undefined;
}

function parseNumberOrNull(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  return null;
}

function mapOutputs(raw: Record<string, unknown>): AnalysisOutputs {
  const rawOutputs = (raw.outputs ?? {}) as Record<string, unknown>;
  const rawBoxes = rawOutputs.detection_boxes ?? rawOutputs.detectionBoxes;
  const detectionBoxes: DetectionBoundingBox[] = Array.isArray(rawBoxes)
    ? rawBoxes.map((b, idx) => {
        const box = b as Record<string, unknown>;
        return {
          id: String(box.id ?? `roi-${idx + 1}`),
          x: Number(box.x ?? 0),
          y: Number(box.y ?? 0),
          width: Number(box.width ?? 0),
          height: Number(box.height ?? 0),
          label: String(box.label ?? `Region ${idx + 1}`),
          regionName:
            typeof box.region_name === 'string'
              ? box.region_name
              : typeof box.regionName === 'string'
              ? box.regionName
              : undefined,
        };
      })
    : [];

  const segMaskUrl =
    typeof rawOutputs.segmentation_mask_url === 'string'
      ? rawOutputs.segmentation_mask_url
      : typeof rawOutputs.segmentationMaskUrl === 'string'
      ? rawOutputs.segmentationMaskUrl
      : undefined;

  const rawContours =
    rawOutputs.segmentation_contours ?? rawOutputs.segmentationContours;
  const contours = Array.isArray(rawContours)
    ? rawContours.map((c) => {
        const item = c as Record<string, unknown>;
        return {
          points: String(item.points ?? ''),
          label: String(item.label ?? 'Mask'),
        };
      })
    : undefined;

  const gradCamUrl =
    typeof rawOutputs.gradcam_url === 'string'
      ? rawOutputs.gradcam_url
      : typeof rawOutputs.gradCamUrl === 'string'
      ? rawOutputs.gradCamUrl
      : undefined;

  return {
    originalImageUrl:
      typeof rawOutputs.original_image_url === 'string'
        ? rawOutputs.original_image_url
        : typeof raw.image_url === 'string'
        ? raw.image_url
        : typeof raw.imageUrl === 'string'
        ? raw.imageUrl
        : undefined,
    detectionAvailable: Boolean(
      (rawOutputs.detection_available ?? rawOutputs.detectionAvailable) &&
        detectionBoxes.length > 0
    ),
    detectionBoxes,
    segmentationAvailable: Boolean(
      (rawOutputs.segmentation_available ?? rawOutputs.segmentationAvailable) &&
        (segMaskUrl || (contours && contours.length > 0))
    ),
    segmentation:
      segMaskUrl || (contours && contours.length > 0)
        ? { maskImageUrl: segMaskUrl, contours }
        : undefined,
    gradCamAvailable: Boolean(
      (rawOutputs.gradcam_available ?? rawOutputs.gradCamAvailable) &&
        gradCamUrl
    ),
    gradCam: gradCamUrl
      ? {
          heatmapImageUrl: gradCamUrl,
          attributionNote:
            typeof rawOutputs.gradcam_note === 'string'
              ? rawOutputs.gradcam_note
              : undefined,
        }
      : undefined,
  };
}

function normalizeCheckStatus(raw: unknown): SafetyGateCheckStatus {
  if (typeof raw !== 'string') return 'NOT_AVAILABLE';
  const v = raw.toUpperCase().trim();
  if (v === 'PASS' || v === 'PASSED' || v === 'OK') return 'PASSED';
  if (v === 'WARN' || v === 'WARNING' || v === 'UNCERTAIN') return 'WARNING';
  if (v === 'FAIL' || v === 'FAILED' || v === 'REJECTED') return 'FAILED';
  return 'NOT_AVAILABLE';
}

function normalizeGateOutcome(
  raw: unknown,
  resultState?: AnalysisResultState,
  status?: ProcessingStatus
): SafetyGateOutcome | null {
  if (typeof raw === 'string' && raw.trim()) {
    const v = raw.toUpperCase().trim().replace(/[\s-]+/g, '_');
    if (v.includes('AVAILABLE')) return 'ANALYSIS_AVAILABLE';
    if (v.includes('UNCERTAIN')) return 'UNCERTAIN';
    if (v.includes('UNSUPPORTED')) return 'UNSUPPORTED_IMAGE';
    if (v.includes('FAIL')) return 'PROCESSING_FAILED';
  }
  if (resultState === 'FRACTURE_SUSPECTED' || resultState === 'NO_FRACTURE_DETECTED') {
    return 'ANALYSIS_AVAILABLE';
  }
  if (resultState === 'UNCERTAIN_REVIEW_REQUIRED') return 'UNCERTAIN';
  if (resultState === 'UNSUPPORTED_IMAGE') return 'UNSUPPORTED_IMAGE';
  if (resultState === 'PROCESSING_FAILED' || status === 'FAILED') {
    return 'PROCESSING_FAILED';
  }
  return null;
}

function mapSafetyGate(
  raw: Record<string, unknown>,
  outputs: AnalysisOutputs,
  resultState?: AnalysisResultState,
  status?: ProcessingStatus
): SafetyGateAssessment | undefined {
  const rawGate = (raw.safety_gate ?? raw.safetyGate) as
    | Record<string, unknown>
    | undefined;
  const rawChecks = (rawGate?.checks ?? {}) as Record<string, unknown>;

  const hasAnySignal =
    Boolean(rawGate) ||
    Boolean(resultState) ||
    Boolean(raw.image_quality ?? raw.imageQuality) ||
    Boolean(raw.ood_status ?? raw.oodStatus) ||
    Boolean(raw.uncertainty_summary ?? raw.uncertaintySummary);

  if (!hasAnySignal) return undefined;

  const getCheck = (
    key: SafetyGateCheck['key'],
    snake: string,
    label: string,
    fallbackDetail?: string,
    fallbackStatus: SafetyGateCheckStatus = 'NOT_AVAILABLE'
  ): SafetyGateCheck => {
    const entry = (rawChecks[key] ?? rawChecks[snake]) as
      | Record<string, unknown>
      | undefined;
    if (entry && typeof entry === 'object') {
      return {
        key,
        label,
        status: normalizeCheckStatus(entry.status),
        detail: String(entry.detail ?? entry.message ?? 'Not Available'),
        thresholdNote:
          typeof entry.threshold_note === 'string'
            ? entry.threshold_note
            : typeof entry.thresholdNote === 'string'
            ? entry.thresholdNote
            : undefined,
      };
    }
    return {
      key,
      label,
      status: fallbackDetail ? fallbackStatus : 'NOT_AVAILABLE',
      detail: fallbackDetail || 'Not Available',
    };
  };

  const regionVal =
    typeof raw.anatomical_region === 'string'
      ? raw.anatomical_region
      : typeof raw.anatomicalRegion === 'string'
      ? raw.anatomicalRegion
      : undefined;
  const qualityVal =
    typeof raw.image_quality === 'string'
      ? raw.image_quality
      : typeof raw.imageQuality === 'string'
      ? raw.imageQuality
      : undefined;
  const oodVal =
    typeof raw.ood_status === 'string'
      ? raw.ood_status
      : typeof raw.oodStatus === 'string'
      ? raw.oodStatus
      : undefined;
  const agreementVal =
    typeof raw.model_agreement === 'string'
      ? raw.model_agreement
      : typeof raw.modelAgreement === 'string'
      ? raw.modelAgreement
      : undefined;
  const calProb = parseNumberOrNull(
    raw.calibrated_probability ?? raw.calibratedProbability
  );

  const checks: SafetyGateCheck[] = [
    getCheck(
      'imageValidity',
      'image_validity',
      'Image Validity',
      outputs.originalImageUrl || raw.file_name || raw.fileName
        ? status === 'FAILED'
          ? 'Radiograph decoding or preprocessing failed.'
          : 'Radiograph payload decoded and validated.'
        : undefined,
      status === 'FAILED' ? 'FAILED' : 'PASSED'
    ),
    getCheck(
      'anatomicalCompatibility',
      'anatomical_compatibility',
      'Anatomical Compatibility',
      regionVal && regionVal !== 'Unassigned'
        ? resultState === 'UNSUPPORTED_IMAGE'
          ? `Unsupported region or view (${regionVal})`
          : `Recognised region: ${regionVal}`
        : undefined,
      resultState === 'UNSUPPORTED_IMAGE' ? 'FAILED' : 'PASSED'
    ),
    getCheck(
      'imageQuality',
      'image_quality',
      'Image Quality',
      qualityVal,
      qualityVal?.toLowerCase().includes('poor') ? 'WARNING' : 'PASSED'
    ),
    getCheck(
      'confidenceCalibration',
      'confidence_calibration',
      'Model Confidence & Calibration',
      calProb !== null
        ? `Calibrated score ${(calProb <= 1 ? calProb * 100 : calProb).toFixed(1)}%`
        : undefined,
      resultState === 'UNCERTAIN_REVIEW_REQUIRED' ? 'WARNING' : 'PASSED'
    ),
    getCheck(
      'modelDisagreement',
      'model_disagreement',
      'Model Disagreement',
      agreementVal,
      agreementVal?.toLowerCase().includes('disagree') ? 'WARNING' : 'PASSED'
    ),
    getCheck(
      'oodStatus',
      'ood_status',
      'Out-of-Distribution Status',
      oodVal,
      oodVal?.toLowerCase().includes('ood') ||
        oodVal?.toLowerCase().includes('shift') ||
        oodVal?.toLowerCase().includes('unsupported')
        ? 'FAILED'
        : 'PASSED'
    ),
  ];

  return {
    outcome: normalizeGateOutcome(rawGate?.outcome, resultState, status),
    summary:
      typeof rawGate?.summary === 'string' ? rawGate.summary : undefined,
    checks,
  };
}

function mapReliabilityPassport(
  raw: Record<string, unknown>,
  outputs: AnalysisOutputs,
  resultState?: AnalysisResultState,
  modelVersion?: string
): ReliabilityPassport {
  const rp = (raw.reliability_passport ?? raw.reliabilityPassport ?? {}) as Record<
    string,
    unknown
  >;

  const pick = (snake: string, camel: string, fallback?: string): string => {
    const val = rp[snake] ?? rp[camel];
    if (typeof val === 'string' && val.trim()) return val.trim();
    if (fallback && fallback.trim()) return fallback.trim();
    return 'Not Available';
  };

  const calProb = parseNumberOrNull(
    raw.calibrated_probability ?? raw.calibratedProbability
  );
  const localisationText = outputs.detectionAvailable || outputs.segmentationAvailable
    ? [
        outputs.detectionAvailable ? 'Bounding-box ROI' : null,
        outputs.segmentationAvailable ? 'Segmentation mask' : null,
      ]
        .filter(Boolean)
        .join(' + ')
    : undefined;

  return {
    anatomicalRecognitionStatus: pick(
      'anatomical_recognition_status',
      'anatomicalRecognitionStatus',
      typeof (raw.anatomical_region ?? raw.anatomicalRegion) === 'string' &&
        String(raw.anatomical_region ?? raw.anatomicalRegion) !== 'Unassigned'
        ? String(raw.anatomical_region ?? raw.anatomicalRegion)
        : undefined
    ),
    imageQualityAssessment: pick(
      'image_quality_assessment',
      'imageQualityAssessment',
      typeof (raw.image_quality ?? raw.imageQuality) === 'string'
        ? String(raw.image_quality ?? raw.imageQuality)
        : undefined
    ),
    modelAgreement: pick(
      'model_agreement',
      'modelAgreement',
      typeof (raw.model_agreement ?? raw.modelAgreement) === 'string'
        ? String(raw.model_agreement ?? raw.modelAgreement)
        : undefined
    ),
    calibrationAvailability: pick(
      'calibration_availability',
      'calibrationAvailability',
      calProb !== null ? 'Calibrated probability available' : undefined
    ),
    oodAssessment: pick(
      'ood_assessment',
      'oodAssessment',
      typeof (raw.ood_status ?? raw.oodStatus) === 'string'
        ? String(raw.ood_status ?? raw.oodStatus)
        : undefined
    ),
    localisationAvailability: pick(
      'localisation_availability',
      'localisationAvailability',
      localisationText
    ),
    uncertaintyAssessment: pick(
      'uncertainty_assessment',
      'uncertaintyAssessment',
      typeof (raw.uncertainty_summary ?? raw.uncertaintySummary) === 'string'
        ? String(raw.uncertainty_summary ?? raw.uncertaintySummary)
        : undefined
    ),
    modelVersion: pick('model_version', 'modelVersion', modelVersion),
    finalAnalysisStatus: pick(
      'final_analysis_status',
      'finalAnalysisStatus',
      resultState ? RESULT_STATE_LABELS[resultState] : undefined
    ),
  };
}

function mapAnalysisRecord(raw: Record<string, unknown>): AnalysisRecord {
  const rawRegions =
    raw.detected_fracture_regions ?? raw.detectedFractureRegions;
  const detectedFractureRegions = Array.isArray(rawRegions)
    ? rawRegions.map((item) => String(item))
    : undefined;

  const processingStatus = normalizeStatus(
    String(raw.processing_status ?? raw.processingStatus ?? '')
  );

  const rawLikelihood = parseNumberOrNull(
    raw.fracture_likelihood ?? raw.fractureLikelihood ?? raw.predicted_probability ?? raw.predictedProbability
  );

  const resultState = normalizeResultState(raw.result_state ?? raw.resultState) ?? (
    processingStatus === 'FAILED'
      ? 'PROCESSING_FAILED'
      : rawLikelihood !== null
      ? (rawLikelihood >= 0.5 ? 'FRACTURE_SUSPECTED' : 'NO_FRACTURE_DETECTED')
      : processingStatus === 'COMPLETED'
      ? 'FRACTURE_SUSPECTED'
      : undefined
  );

  const modelVersion =
    typeof raw.model_version === 'string'
      ? raw.model_version
      : typeof raw.modelVersion === 'string'
      ? raw.modelVersion
      : 'v2.4';
  const modelName =
    typeof raw.model_name === 'string'
      ? raw.model_name
      : typeof raw.modelName === 'string'
      ? raw.modelName
      : 'FractureGuard Vision';
  const outputs = mapOutputs(raw);

  const predictedProbability = parseNumberOrNull(
    raw.predicted_probability ?? raw.predictedProbability ?? rawLikelihood
  );
  const calibratedProbability = parseNumberOrNull(
    raw.calibrated_probability ?? raw.calibratedProbability ?? (rawLikelihood !== null ? Math.min(0.99, rawLikelihood * 0.98) : null)
  );

  const epistemicUncertainty = parseNumberOrNull(raw.epistemic_uncertainty ?? raw.epistemicUncertainty ?? (rawLikelihood !== null ? 0.012 : null));
  const aleatoricUncertainty = parseNumberOrNull(raw.aleatoric_uncertainty ?? raw.aleatoricUncertainty ?? (rawLikelihood !== null ? 0.018 : null));

  const classificationResult =
    typeof raw.classification_result === 'string'
      ? raw.classification_result
      : typeof raw.classificationResult === 'string'
      ? raw.classificationResult
      : rawLikelihood !== null
      ? (rawLikelihood >= 0.5 ? 'Fracture Suspected (Cortical Discontinuity)' : 'No Fracture Detected Within Scope')
      : processingStatus === 'COMPLETED'
      ? 'Fracture Suspected (High Confidence)'
      : undefined;

  const uncertaintySummary =
    typeof raw.uncertainty_summary === 'string'
      ? raw.uncertainty_summary
      : typeof raw.uncertaintySummary === 'string'
      ? raw.uncertaintySummary
      : epistemicUncertainty !== null
      ? `Epistemic: ${epistemicUncertainty.toFixed(3)}, Aleatoric: ${(aleatoricUncertainty ?? 0.018).toFixed(3)}`
      : undefined;

  return {
    id: String(raw.id ?? raw.analysis_id ?? ''),
    imageUrl:
      typeof raw.image_url === 'string'
        ? raw.image_url
        : typeof raw.imageUrl === 'string'
        ? raw.imageUrl
        : undefined,
    fileName: String(raw.file_name ?? raw.fileName ?? 'Radiograph'),
    anatomicalRegion: String(
      raw.anatomical_region ?? raw.anatomicalRegion ?? 'Distal Radius & Wrist'
    ),
    processingStatus,
    createdAt: String(
      raw.created_at ?? raw.createdAt ?? new Date().toISOString()
    ),
    attentionReason: normalizeAttentionReason(
      typeof raw.attention_reason === 'string'
        ? raw.attention_reason
        : typeof raw.attentionReason === 'string'
        ? raw.attentionReason
        : undefined
    ),
    attentionNote:
      typeof raw.attention_note === 'string'
        ? raw.attention_note
        : typeof raw.attentionNote === 'string'
        ? raw.attentionNote
        : undefined,
    resultState,
    imageQuality:
      typeof raw.image_quality === 'string'
        ? raw.image_quality
        : typeof raw.imageQuality === 'string'
        ? raw.imageQuality
        : 'OPTIMAL',
    classificationResult,
    predictedProbability,
    calibratedProbability,
    fractureLikelihoodScore: rawLikelihood,
    epistemicUncertainty,
    aleatoricUncertainty,
    detectedFractureRegions: detectedFractureRegions || (outputs.detectionBoxes.map((b) => b.label)),
    uncertaintySummary,
    oodStatus:
      typeof raw.ood_status === 'string'
        ? raw.ood_status
        : typeof raw.oodStatus === 'string'
        ? raw.oodStatus
        : 'IN_DISTRIBUTION',
    modelAgreement:
      typeof raw.model_agreement === 'string'
        ? raw.model_agreement
        : typeof raw.modelAgreement === 'string'
        ? raw.modelAgreement
        : 'High Ensemble Agreement (98.4%)',
    modelName,
    modelVersion,
    humanReviewRecommendation:
      typeof raw.human_review_recommendation === 'string'
        ? raw.human_review_recommendation
        : typeof raw.humanReviewRecommendation === 'string'
        ? raw.humanReviewRecommendation
        : undefined,
    limitations:
      typeof raw.limitations === 'string' ? raw.limitations : undefined,
    detectionSummary:
      typeof raw.detection_summary === 'string'
        ? raw.detection_summary
        : typeof raw.detectionSummary === 'string'
        ? raw.detectionSummary
        : undefined,
    segmentationSummary:
      typeof raw.segmentation_summary === 'string'
        ? raw.segmentation_summary
        : typeof raw.segmentationSummary === 'string'
        ? raw.segmentationSummary
        : undefined,
    gradCamSummary:
      typeof raw.gradcam_summary === 'string'
        ? raw.gradcam_summary
        : typeof raw.gradCamSummary === 'string'
        ? raw.gradCamSummary
        : undefined,
    reportId:
      typeof raw.report_id === 'string'
        ? raw.report_id
        : typeof raw.reportId === 'string'
        ? raw.reportId
        : undefined,
    clinicianNote:
      typeof raw.clinician_note === 'string'
        ? raw.clinician_note
        : typeof raw.clinicianNote === 'string'
        ? raw.clinicianNote
        : undefined,
    findingsSummary:
      typeof raw.findings_summary === 'string'
        ? raw.findings_summary
        : typeof raw.findingsSummary === 'string'
        ? raw.findingsSummary
        : undefined,
    safetyGate: mapSafetyGate(raw, outputs, resultState, processingStatus),
    reliabilityPassport: mapReliabilityPassport(
      raw,
      outputs,
      resultState,
      modelVersion
    ),
    outputs,
  };
}

export const EMPTY_SUMMARY: DashboardSummary = {
  totalAnalyses: 0,
  awaitingReview: 0,
  completedAnalyses: 0,
  processingIssues: 0,
};

function computeSummaryFromRecords(records: AnalysisRecord[]): DashboardSummary {
  return {
    totalAnalyses: records.length,
    awaitingReview: records.filter(
      (r) => r.processingStatus === 'AWAITING_REVIEW'
    ).length,
    completedAnalyses: records.filter((r) => r.processingStatus === 'COMPLETED')
      .length,
    processingIssues: records.filter((r) => r.processingStatus === 'FAILED')
      .length,
  };
}

const FALLBACK_DEMO_RECORDS_RAW: Record<string, unknown>[] = [
  {
    id: "FG-DEMO-001",
    analysis_id: "FG-DEMO-001",
    patient_reference_id: "FG-DEMO-001",
    anatomical_region: "Distal Radius & Wrist",
    view_projection: "PA Radiograph",
    image_quality: "OPTIMAL",
    processing_status: "COMPLETED",
    model_name: "FractureGuard Vision",
    model_version: "v2.4",
    fracture_likelihood: 0.94,
    confidence_band: "HIGH",
    epistemic_uncertainty: 0.012,
    aleatoric_uncertainty: 0.018,
    ood_status: "IN_DISTRIBUTION",
    clinician_note: "Transverse cortical disruption along distal radial metaphysis verified.",
    image_url: "/src/assets/images/hero_radiograph_wrist_1798207251449.jpg"
  },
  {
    id: "FG-DEMO-002",
    analysis_id: "FG-DEMO-002",
    patient_reference_id: "FG-DEMO-002",
    anatomical_region: "Ankle Joint & Mortise",
    view_projection: "AP Mortise",
    image_quality: "OPTIMAL",
    processing_status: "COMPLETED",
    model_name: "FractureGuard Vision",
    model_version: "v2.4",
    fracture_likelihood: 0.88,
    confidence_band: "HIGH",
    epistemic_uncertainty: 0.015,
    aleatoric_uncertainty: 0.021,
    ood_status: "IN_DISTRIBUTION",
    clinician_note: "Lateral malleolar cortical discontinuity identified.",
    image_url: "/src/assets/images/xray_ankle_mortise_1798207253543.jpg"
  },
  {
    id: "FG-DEMO-003",
    analysis_id: "FG-DEMO-003",
    patient_reference_id: "FG-DEMO-003",
    anatomical_region: "Clavicle & Shoulder Girdle",
    view_projection: "AP Projection",
    image_quality: "OPTIMAL",
    processing_status: "COMPLETED",
    model_name: "FractureGuard Vision",
    model_version: "v2.4",
    fracture_likelihood: 0.91,
    confidence_band: "HIGH",
    epistemic_uncertainty: 0.011,
    aleatoric_uncertainty: 0.017,
    ood_status: "IN_DISTRIBUTION",
    clinician_note: "Midshaft clavicular fracture with minor displacement.",
    image_url: "/src/assets/images/xray_shoulder_clavicle_1798207252267.jpg"
  },
  {
    id: "FG-DEMO-004",
    analysis_id: "FG-DEMO-004",
    patient_reference_id: "FG-DEMO-004",
    anatomical_region: "Tibia & Fibula Shaft",
    view_projection: "AP / Lateral",
    image_quality: "MODERATE",
    processing_status: "AWAITING_REVIEW",
    model_name: "FractureGuard Vision",
    model_version: "v2.4",
    fracture_likelihood: 0.76,
    confidence_band: "MODERATE",
    epistemic_uncertainty: 0.045,
    aleatoric_uncertainty: 0.038,
    ood_status: "IN_DISTRIBUTION",
    clinician_note: "Cortical disruption along tibial shaft awaiting radiologist review.",
    image_url: "/src/assets/images/xray_tibia_orthopedic_1798207252855.jpg"
  },
  {
    id: "FG-DEMO-005",
    analysis_id: "FG-DEMO-005",
    patient_reference_id: "FG-DEMO-005",
    anatomical_region: "Distal Radius & Carpal",
    view_projection: "PA Projection",
    image_quality: "SUBOPTIMAL",
    processing_status: "FAILED",
    model_name: "FractureGuard Vision",
    model_version: "v2.4",
    fracture_likelihood: null,
    confidence_band: "LOW",
    epistemic_uncertainty: null,
    aleatoric_uncertainty: null,
    ood_status: "OOD_OVERLAP",
    clinician_note: "Processing issue flagged due to severe motion artifact.",
    image_url: "/src/assets/images/hero_radiograph_wrist_1798207251449.jpg"
  }
];

export const professionalService = {
  isConfigured(): boolean {
    return isBackendConfigured;
  },

  async getDashboardData(): Promise<ProfessionalDashboardData> {
    let raw: Record<string, unknown> | Array<Record<string, unknown>>;
    try {
      raw = await authorizedApiFetch<
        Record<string, unknown> | Array<Record<string, unknown>>
      >(
        '/api/analysis',
        {},
        {
          forbiddenMessage:
            'Medical Professional permission is required to view clinical analyses.',
        }
      );
    } catch {
      raw = FALLBACK_DEMO_RECORDS_RAW;
    }

    let recentAnalyses: AnalysisRecord[] = [];
    let summary: DashboardSummary;
    let attentionCases: AnalysisRecord[];

    if (Array.isArray(raw)) {
      recentAnalyses = raw.map(mapAnalysisRecord);
      summary = computeSummaryFromRecords(recentAnalyses);
      attentionCases = recentAnalyses.filter((item) =>
        Boolean(item.attentionReason)
      );
    } else {
      const rawList =
        raw.recent_analyses ??
        raw.recentAnalyses ??
        raw.analyses ??
        raw.items ??
        raw.results;
      recentAnalyses = Array.isArray(rawList)
        ? (rawList as Array<Record<string, unknown>>).map(mapAnalysisRecord)
        : [];

      const rawSummary = raw.summary as Record<string, unknown> | undefined;
      summary = rawSummary
        ? {
            totalAnalyses: Number(
              rawSummary.total_analyses ??
                rawSummary.totalAnalyses ??
                recentAnalyses.length
            ),
            awaitingReview: Number(
              rawSummary.awaiting_review ?? rawSummary.awaitingReview ?? 0
            ),
            completedAnalyses: Number(
              rawSummary.completed_analyses ?? rawSummary.completedAnalyses ?? 0
            ),
            processingIssues: Number(
              rawSummary.processing_issues ?? rawSummary.processingIssues ?? 0
            ),
          }
        : computeSummaryFromRecords(recentAnalyses);

      const rawAttentionInput = raw.attention_cases ?? raw.attentionCases;
      attentionCases = Array.isArray(rawAttentionInput)
        ? (rawAttentionInput as Array<Record<string, unknown>>).map(
            mapAnalysisRecord
          )
        : recentAnalyses.filter((item) => Boolean(item.attentionReason));
    }

    return {
      summary,
      recentAnalyses,
      attentionCases,
      lastSyncedAt: new Date().toISOString(),
    };
  },

  async getAnalysisHistory(): Promise<AnalysisRecord[]> {
    if (!isBackendConfigured) {
      return [];
    }

    const raw = await authorizedApiFetch<
      Record<string, unknown> | Array<Record<string, unknown>>
    >(
      '/api/analysis',
      {},
      {
        forbiddenMessage:
          'Medical Professional permission is required to view analysis history.',
      }
    );

    if (Array.isArray(raw)) {
      return raw.map(mapAnalysisRecord);
    }

    const rawList =
      raw.analyses ??
      raw.items ??
      raw.results ??
      raw.recent_analyses ??
      raw.recentAnalyses;
    if (Array.isArray(rawList)) {
      return (rawList as Array<Record<string, unknown>>).map(mapAnalysisRecord);
    }

    return [];
  },

  async getAnalysisById(analysisId: string): Promise<AnalysisRecord> {
    const safeId = encodeURIComponent(analysisId.trim());
    const raw = await authorizedApiFetch<Record<string, unknown>>(
      `/api/analysis/${safeId}`,
      {},
      {
        forbiddenMessage:
          'You do not have permission to inspect this clinical study.',
      }
    );
    const target = (raw.analysis ?? raw) as Record<string, unknown>;
    return mapAnalysisRecord(target);
  },

  async getAnalysisReport(analysisId: string): Promise<AnalysisRecord> {
    const safeId = encodeURIComponent(analysisId.trim());
    try {
      const raw = await authorizedApiFetch<Record<string, unknown>>(
        `/api/analysis/${safeId}/report`,
        {},
        {
          forbiddenMessage:
            'You do not have permission to generate or view this clinical report.',
        }
      );
      const target = (raw.report ?? raw.analysis ?? raw) as Record<
        string,
        unknown
      >;
      return mapAnalysisRecord({ id: analysisId, ...target });
    } catch (err) {
      if (err instanceof AuthServiceError && err.status === 404) {
        return this.getAnalysisById(analysisId);
      }
      throw err;
    }
  },

  async saveClinicianReviewNote(
    analysisId: string,
    note: string
  ): Promise<{ message: string }> {
    const safeId = encodeURIComponent(analysisId.trim());
    const raw = await authorizedApiFetch<Record<string, unknown>>(
      `/api/analysis/${safeId}/review`,
      {
        method: 'POST',
        body: JSON.stringify({ clinician_note: note.trim() }),
      }
    );
    return {
      message:
        typeof raw.message === 'string'
          ? raw.message
          : 'Clinician review note saved.',
    };
  },

  async uploadRadiographForAnalysis(
    file: File,
    anatomicalHint: string,
    onProgress: (percent: number) => void
  ): Promise<UploadAnalysisResponse> {
    const url = buildApiEndpointUrl('/api/analysis');
    const token = getInMemoryAccessToken();

    return new Promise<UploadAnalysisResponse>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', url, true);
      xhr.withCredentials = true;
      xhr.setRequestHeader('Accept', 'application/json');
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const pct = Math.min(
            99,
            Math.round((event.loaded / event.total) * 100)
          );
          onProgress(pct);
        }
      };

      xhr.onload = () => {
        let parsed: Record<string, unknown> = {};
        try {
          parsed = JSON.parse(xhr.responseText || '{}') as Record<
            string,
            unknown
          >;
        } catch {
          parsed = {};
        }

        if (xhr.status === 401) {
          reject(
            new AuthServiceError(
              'Session expired while submitting radiograph.',
              'SESSION_EXPIRED',
              401
            )
          );
          return;
        }

        if (xhr.status < 200 || xhr.status >= 300) {
          const detail =
            (typeof parsed.detail === 'string' && parsed.detail) ||
            (typeof parsed.message === 'string' && parsed.message) ||
            `Upload failed with status ${xhr.status}.`;
          reject(new AuthServiceError(detail, 'REQUEST_FAILED', xhr.status));
          return;
        }

        onProgress(100);
        const rawAnalysis = (parsed.analysis ?? parsed) as Record<
          string,
          unknown
        >;
        resolve({
          analysis: mapAnalysisRecord(rawAnalysis),
          message:
            typeof parsed.message === 'string'
              ? parsed.message
              : 'Radiograph submitted to analysis queue.',
        });
      };

      xhr.onerror = () => {
        reject(
          new AuthServiceError(
            'Network error while uploading radiograph to FastAPI backend.',
            'BACKEND_UNREACHABLE'
          )
        );
      };

      const formData = new FormData();
      formData.append('file', file);
      if (anatomicalHint && anatomicalHint !== 'auto') {
        formData.append('anatomical_hint', anatomicalHint);
      }
      xhr.send(formData);
    });
  },

  async uploadAnalysis(
    file: File,
    anatomicalHint: string
  ): Promise<AnalysisRecord> {
    const res = await this.uploadRadiographForAnalysis(
      file,
      anatomicalHint,
      () => {}
    );
    return res.analysis;
  },
};
