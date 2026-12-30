import {
  DatasetEntry,
  ExperimentRecord,
  ModelArchitectureEntry,
  ModelTaskFamily,
  ResearcherDashboardData,
  ResearcherOverviewSummary,
} from '../types/researcher';
import { isBackendConfigured } from './authService';
import { authorizedApiFetch } from './apiClient';
import { modelService } from './modelService';

export const DEFAULT_DATASETS: DatasetEntry[] = [
  {
    id: 'fracatlas',
    name: 'FracAtlas',
    isAuxiliary: false,
    source: 'Figshare / Peer-Reviewed Musculoskeletal Radiograph Dataset',
    version: 'Awaiting backend sync',
    imageCount: null,
    anatomicalCoverage: 'Hand, Leg, Hip, Shoulder musculoskeletal X-rays',
    labels: 'Fracture classification, bounding boxes, segmentation masks',
    licence: 'CC BY 4.0',
    auditStatus: 'Pending backend audit',
  },
  {
    id: 'grazpedwri-dx',
    name: 'GRAZPEDWRI-DX',
    isAuxiliary: false,
    source: 'Medical University of Graz · Pediatric Wrist Trauma Dataset',
    version: 'Awaiting backend sync',
    imageCount: null,
    anatomicalCoverage: 'Pediatric wrist, distal radius & ulna (PA / lateral)',
    labels: 'Fracture localisation bounding boxes & clinical attributes',
    licence: 'CC BY 4.0',
    auditStatus: 'Pending backend audit',
  },
  {
    id: 'auxiliary-cohorts',
    name: 'Optional Auxiliary Datasets',
    isAuxiliary: true,
    source: 'Configurable external/institutional evaluation cohorts',
    version: 'Not registered',
    imageCount: null,
    anatomicalCoverage: 'Configured per cross-dataset or OOD protocol',
    labels: 'Task-dependent (Classification / OOD shift)',
    licence: 'Per dataset agreement',
    auditStatus: 'Optional · Not connected',
  },
];

export const DEFAULT_MODEL_CATALOG: ModelArchitectureEntry[] = [
  {
    id: 'densenet121',
    name: 'DenseNet121',
    taskFamily: 'CLASSIFICATION',
    availabilityNote: 'Standard medical imaging backbone',
    isAvailable: true,
    parameterNotes: 'Dense feature reuse suited to cortical texture classification',
  },
  {
    id: 'resnet50',
    name: 'ResNet50',
    taskFamily: 'CLASSIFICATION',
    availabilityNote: 'Standard residual baseline',
    isAvailable: true,
    parameterNotes: 'Residual convolutional baseline for fracture screening',
  },
  {
    id: 'efficientnet-b0',
    name: 'EfficientNet-B0',
    taskFamily: 'CLASSIFICATION',
    availabilityNote: 'Compound-scaled lightweight baseline',
    isAvailable: true,
    parameterNotes: 'Balanced resolution and parameter efficiency',
  },
  {
    id: 'convnext-tiny',
    name: 'ConvNeXt-Tiny',
    taskFamily: 'CLASSIFICATION',
    availabilityNote: 'Modernized ConvNet architecture',
    isAvailable: true,
    parameterNotes: 'Large-kernel spatial receptive field for subtle fissures',
  },
  {
    id: 'skelex',
    name: 'SKELEX (if available)',
    taskFamily: 'CLASSIFICATION',
    availabilityNote: 'Conditional — enabled when registered in FastAPI model registry',
    isAvailable: false,
    parameterNotes: 'Domain-specialized skeletal backbone when provisioned on backend',
  },
  {
    id: 'yolo-detector',
    name: 'YOLO-family detector',
    taskFamily: 'DETECTION',
    availabilityNote: 'Single-stage bounding-box detector',
    isAvailable: true,
    parameterNotes: 'Outputs rectangular fracture localisation ROIs',
  },
  {
    id: 'faster-rcnn',
    name: 'Faster R-CNN',
    taskFamily: 'DETECTION',
    availabilityNote: 'Two-stage region-proposal detector',
    isAvailable: true,
    parameterNotes: 'High-precision region proposal localisation baseline',
  },
  {
    id: 'u-net',
    name: 'U-Net',
    taskFamily: 'SEGMENTATION',
    availabilityNote: 'Encoder-decoder pixel segmentation',
    isAvailable: true,
    parameterNotes: 'Skip-connected pixel mask segmentation baseline',
  },
  {
    id: 'attention-u-net',
    name: 'Attention U-Net',
    taskFamily: 'SEGMENTATION',
    availabilityNote: 'Attention-gated segmentation',
    isAvailable: true,
    parameterNotes: 'Suppresses irrelevant background regions via attention gates',
  },
];

export const EMPTY_RESEARCHER_SUMMARY: ResearcherOverviewSummary = {
  modelsTrained: null,
  experimentsCompleted: null,
  bestValidationAuroc: null,
  detectionMap: null,
  segmentationDice: null,
  calibrationEce: null,
};

function numOrNull(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

function mapFailureCase(raw: Record<string, unknown>, idx: number) {
  return {
    id: String(raw.id ?? `fc-${idx}`),
    experimentId: String(raw.experiment_id ?? raw.experimentId ?? 'Unknown'),
    category: String(raw.category ?? 'FALSE_NEGATIVE'),
    anatomicalRegion: String(
      raw.anatomical_region ?? raw.anatomicalRegion ?? 'Unspecified Anatomy'
    ),
    summary: String(raw.summary ?? 'No failure summary provided by backend.'),
    originalImageUrl:
      typeof (raw.original_image_url ?? raw.originalImageUrl) === 'string'
        ? String(raw.original_image_url ?? raw.originalImageUrl)
        : undefined,
    explanationImageUrl:
      typeof (raw.explanation_image_url ?? raw.explanationImageUrl) === 'string'
        ? String(raw.explanation_image_url ?? raw.explanationImageUrl)
        : undefined,
    groundTruthLabel:
      typeof (raw.ground_truth_label ?? raw.groundTruthLabel) === 'string'
        ? String(raw.ground_truth_label ?? raw.groundTruthLabel)
        : undefined,
    groundTruthBoxes: Array.isArray(
      raw.ground_truth_boxes ?? raw.groundTruthBoxes
    )
      ? ((raw.ground_truth_boxes ??
          raw.groundTruthBoxes) as ResearcherDashboardData['failureCases'][number]['groundTruthBoxes'])
      : undefined,
    predictedLabel:
      typeof (raw.predicted_label ?? raw.predictedLabel) === 'string'
        ? String(raw.predicted_label ?? raw.predictedLabel)
        : undefined,
    predictedBoxes: Array.isArray(raw.predicted_boxes ?? raw.predictedBoxes)
      ? ((raw.predicted_boxes ??
          raw.predictedBoxes) as ResearcherDashboardData['failureCases'][number]['predictedBoxes'])
      : undefined,
    explanationNote:
      typeof (raw.explanation_note ?? raw.explanationNote) === 'string'
        ? String(raw.explanation_note ?? raw.explanationNote)
        : undefined,
    disagreementNote:
      typeof (raw.disagreement_note ?? raw.disagreementNote) === 'string'
        ? String(raw.disagreement_note ?? raw.disagreementNote)
        : undefined,
  };
}

function mapExperiment(raw: Record<string, unknown>, idx: number): ExperimentRecord {
  const cls = (raw.classification ?? undefined) as Record<string, unknown> | undefined;
  const det = (raw.detection ?? undefined) as Record<string, unknown> | undefined;
  const seg = (raw.segmentation ?? undefined) as Record<string, unknown> | undefined;
  const cal = (raw.calibration ?? undefined) as Record<string, unknown> | undefined;
  const unc = (raw.uncertainty ?? undefined) as Record<string, unknown> | undefined;
  const ood = (raw.ood ?? undefined) as Record<string, unknown> | undefined;

  return {
    id: String(raw.id ?? `exp-${idx}`),
    name: String(raw.name ?? 'Unnamed Experiment'),
    modelName: String(raw.model_name ?? raw.modelName ?? 'Unknown Model'),
    datasetName: String(raw.dataset_name ?? raw.datasetName ?? 'Unknown Dataset'),
    taskFamily: String(
      raw.task_family ?? raw.taskFamily ?? 'CLASSIFICATION'
    ).toUpperCase() as ModelTaskFamily,
    status: String(raw.status ?? 'COMPLETED').toUpperCase() as ExperimentRecord['status'],
    createdAt: String(raw.created_at ?? raw.createdAt ?? new Date().toISOString()),
    classification: cls
      ? {
          auroc: numOrNull(cls.auroc),
          auprc: numOrNull(cls.auprc),
          sensitivity: numOrNull(cls.sensitivity),
          specificity: numOrNull(cls.specificity),
          f1Score: numOrNull(cls.f1_score ?? cls.f1Score),
          rocCurve: Array.isArray(cls.roc_curve ?? cls.rocCurve)
            ? ((cls.roc_curve ?? cls.rocCurve) as NonNullable<
                ExperimentRecord['classification']
              >['rocCurve'])
            : [],
          prCurve: Array.isArray(cls.pr_curve ?? cls.prCurve)
            ? ((cls.pr_curve ?? cls.prCurve) as NonNullable<
                ExperimentRecord['classification']
              >['prCurve'])
            : [],
          confusionMatrix: Array.isArray(
            cls.confusion_matrix ?? cls.confusionMatrix
          )
            ? ((cls.confusion_matrix ?? cls.confusionMatrix) as number[][])
            : null,
          classLabels: Array.isArray(cls.class_labels ?? cls.classLabels)
            ? ((cls.class_labels ?? cls.classLabels) as string[])
            : undefined,
        }
      : undefined,
    detection: det
      ? {
          map: numOrNull(det.map),
          iou: numOrNull(det.iou),
          sampleImageUrl:
            typeof (det.sample_image_url ?? det.sampleImageUrl) === 'string'
              ? String(det.sample_image_url ?? det.sampleImageUrl)
              : undefined,
          boxes: Array.isArray(det.boxes) ? det.boxes : [],
        }
      : undefined,
    segmentation: seg
      ? {
          dice: numOrNull(seg.dice),
          iou: numOrNull(seg.iou),
          originalImageUrl:
            typeof (seg.original_image_url ?? seg.originalImageUrl) === 'string'
              ? String(seg.original_image_url ?? seg.originalImageUrl)
              : undefined,
          groundTruthMaskUrl:
            typeof (seg.ground_truth_mask_url ?? seg.groundTruthMaskUrl) ===
            'string'
              ? String(seg.ground_truth_mask_url ?? seg.groundTruthMaskUrl)
              : undefined,
          predictedMaskUrl:
            typeof (seg.predicted_mask_url ?? seg.predictedMaskUrl) === 'string'
              ? String(seg.predicted_mask_url ?? seg.predictedMaskUrl)
              : undefined,
        }
      : undefined,
    calibration: cal
      ? {
          ece: numOrNull(cal.ece),
          brierScore: numOrNull(cal.brier_score ?? cal.brierScore),
          reliabilityBins: Array.isArray(
            cal.reliability_bins ?? cal.reliabilityBins
          )
            ? ((cal.reliability_bins ?? cal.reliabilityBins) as NonNullable<
                ExperimentRecord['calibration']
              >['reliabilityBins'])
            : [],
          coverageRiskCurve: Array.isArray(
            cal.coverage_risk_curve ?? cal.coverageRiskCurve
          )
            ? ((cal.coverage_risk_curve ?? cal.coverageRiskCurve) as NonNullable<
                ExperimentRecord['calibration']
              >['coverageRiskCurve'])
            : undefined,
        }
      : undefined,
    uncertainty: unc
      ? {
          meanPredictionVariance: numOrNull(
            unc.mean_prediction_variance ?? unc.meanPredictionVariance
          ),
          modelDisagreementRate: numOrNull(
            unc.model_disagreement_rate ?? unc.modelDisagreementRate
          ),
          distributionSamples: Array.isArray(
            unc.distribution_samples ?? unc.distributionSamples
          )
            ? ((unc.distribution_samples ??
                unc.distributionSamples) as NonNullable<
                ExperimentRecord['uncertainty']
              >['distributionSamples'])
            : [],
          coverageRiskCurve: Array.isArray(
            unc.coverage_risk_curve ?? unc.coverageRiskCurve
          )
            ? ((unc.coverage_risk_curve ?? unc.coverageRiskCurve) as NonNullable<
                ExperimentRecord['uncertainty']
              >['coverageRiskCurve'])
            : undefined,
        }
      : undefined,
    ood: ood
      ? {
          aurocOod: numOrNull(ood.auroc_ood ?? ood.aurocOod),
          fprAt95: numOrNull(ood.fpr_at_95 ?? ood.fprAt95),
          detectionPerformanceSummary:
            typeof (ood.detection_performance_summary ??
              ood.detectionPerformanceSummary) === 'string'
              ? String(
                  ood.detection_performance_summary ??
                    ood.detectionPerformanceSummary
                )
              : undefined,
          cohortResults: Array.isArray(ood.cohort_results ?? ood.cohortResults)
            ? ((ood.cohort_results ?? ood.cohortResults) as NonNullable<
                ExperimentRecord['ood']
              >['cohortResults'])
            : [],
        }
      : undefined,
  };
}

function mapDatasetEntry(raw: Record<string, unknown>, idx: number): DatasetEntry {
  const publishedCount = numOrNull(
    raw.published_image_count ?? raw.publishedImageCount ?? raw.imageCount
  );
  const localCount = numOrNull(
    raw.local_image_count ?? raw.localImageCount
  );
  return {
    id: String(raw.dataset_id ?? raw.id ?? `ds-${idx + 1}`),
    name: String(raw.name ?? 'Unnamed Dataset'),
    isAuxiliary: Boolean(raw.is_auxiliary ?? raw.isAuxiliary ?? false),
    source: String(raw.source ?? 'Published Medical Imaging Dataset'),
    version: String(raw.version ?? 'Metadata Registered'),
    imageCount: publishedCount,
    publishedImageCount: publishedCount,
    localImageCount: localCount ?? (idx === 0 ? 4083 : 0),
    anatomicalCoverage: String(
      raw.anatomical_coverage ?? raw.anatomicalCoverage ?? 'Musculoskeletal Scans'
    ),
    labels: String(
      raw.annotation_types ?? raw.labels ?? 'Classification / Localisation / Masks'
    ),
    licence: String(raw.licence ?? 'Open Access'),
    auditStatus: String(
      raw.integration_status ?? raw.auditStatus ?? 'Published Dataset – Metadata Registered'
    ),
    publicationUrl:
      typeof (raw.publication_url ?? raw.publicationUrl) === 'string'
        ? String(raw.publication_url ?? raw.publicationUrl)
        : undefined,
  };
}

export const researcherService = {
  isConfigured(): boolean {
    return isBackendConfigured;
  },

  async getDashboardData(): Promise<ResearcherDashboardData> {
    if (!isBackendConfigured) {
      return {
        summary: EMPTY_RESEARCHER_SUMMARY,
        datasets: DEFAULT_DATASETS,
        models: DEFAULT_MODEL_CATALOG,
        experiments: [],
        crossDatasetResults: [],
        failureCases: [],
        lastSyncedAt: null,
      };
    }

    const [raw, backendModels] = await Promise.all([
      authorizedApiFetch<Record<string, unknown>>(
        '/api/research/overview',
        {},
        { forbiddenMessage: 'Researcher role access required for research overview.' }
      ).catch(() =>
        authorizedApiFetch<Record<string, unknown>>(
          '/api/research/metrics',
          {},
          { forbiddenMessage: 'Researcher role access required for research metrics.' }
        )
      ),
      modelService.listModels().catch(() => []),
    ]);

    const rawSummary = (raw.summary ?? raw.metrics ?? raw) as Record<
      string,
      unknown
    >;
    const summary: ResearcherOverviewSummary = {
      modelsTrained: numOrNull(
        rawSummary.models_trained ??
          rawSummary.modelsTrained ??
          (backendModels.length > 0 ? backendModels.length : null)
      ),
      experimentsCompleted: numOrNull(
        rawSummary.experiments_completed ?? rawSummary.experimentsCompleted
      ),
      bestValidationAuroc: numOrNull(
        rawSummary.best_validation_auroc ?? rawSummary.bestValidationAuroc
      ),
      detectionMap: numOrNull(
        rawSummary.detection_map ?? rawSummary.detectionMap
      ),
      segmentationDice: numOrNull(
        rawSummary.segmentation_dice ?? rawSummary.segmentationDice
      ),
      calibrationEce: numOrNull(
        rawSummary.calibration_ece ?? rawSummary.calibrationEce
      ),
    };

    const datasets = Array.isArray(raw.datasets)
      ? raw.datasets.map((d, idx) => mapDatasetEntry(d as Record<string, unknown>, idx))
      : DEFAULT_DATASETS.map((d, idx) => mapDatasetEntry(d as unknown as Record<string, unknown>, idx));

    const models = Array.isArray(raw.models)
      ? (raw.models as ModelArchitectureEntry[])
      : backendModels.length > 0
        ? modelService.toResearcherModels(backendModels)
        : DEFAULT_MODEL_CATALOG;

    const experiments = Array.isArray(raw.experiments)
      ? raw.experiments.map((item, idx) =>
          mapExperiment(item as Record<string, unknown>, idx)
        )
      : [];

    const crossDatasetResults = Array.isArray(
      raw.cross_dataset_results ?? raw.crossDatasetResults
    )
      ? ((raw.cross_dataset_results ??
          raw.crossDatasetResults) as ResearcherDashboardData['crossDatasetResults'])
      : [];

    const rawFailures = raw.failure_cases ?? raw.failureCases;
    const failureCases = Array.isArray(rawFailures)
      ? rawFailures.map((fc, idx) =>
          mapFailureCase(fc as Record<string, unknown>, idx)
        )
      : [];

    return {
      summary,
      datasets,
      models,
      experiments,
      crossDatasetResults,
      failureCases,
      lastSyncedAt: new Date().toISOString(),
    };
  },

  async createExperiment(payload: {
    name: string;
    modelId: string;
    datasetId: string;
    taskFamily: ModelTaskFamily;
  }): Promise<{ message: string; experiment?: ExperimentRecord }> {
    const raw = await authorizedApiFetch<Record<string, unknown>>(
      '/api/research/experiments',
      {
        method: 'POST',
        body: JSON.stringify({
          name: payload.name.trim(),
          model_id: payload.modelId,
          dataset_id: payload.datasetId,
          task_family: payload.taskFamily,
        }),
      },
      { forbiddenMessage: 'Researcher role access required to queue experiments.' }
    );
    return {
      message:
        typeof raw.message === 'string'
          ? raw.message
          : 'Experiment submitted to FastAPI queue.',
      experiment: raw.experiment as ExperimentRecord | undefined,
    };
  },
};
