import { AdminModelRecord } from '../types/admin';
import { ModelArchitectureEntry, ModelTaskFamily } from '../types/researcher';
import { authorizedApiFetch } from './apiClient';
import { isBackendConfigured } from './authService';

export interface ModelDetailRecord {
  id: string;
  modelName: string;
  version: string;
  modelType: string;
  taskFamily: ModelTaskFamily;
  datasetSource: string;
  supportedAnatomy: string;
  deploymentStatus: string;
  evaluationStatus: string;
  isAvailable: boolean;
  availabilityNote: string;
  parameterNotes: string;
  calibrationMethod?: string;
  oodDetector?: string;
  limitations?: string;
}

export interface ApiHealthPayload {
  status: string;
  detail: string;
  checkedAt: string;
}

function normalizeTaskFamily(rawType: unknown): ModelTaskFamily {
  const value = String(rawType ?? '').toUpperCase();
  if (value.includes('DETECT')) return 'DETECTION';
  if (value.includes('SEG')) return 'SEGMENTATION';
  return 'CLASSIFICATION';
}

function mapModelDetail(raw: Record<string, unknown>): ModelDetailRecord {
  const id = String(raw.id ?? raw.model_id ?? raw.name ?? '');
  const modelName = String(
    raw.model_name ?? raw.modelName ?? raw.name ?? 'Unnamed Model'
  );
  const modelType = String(
    raw.model_type ?? raw.modelType ?? raw.task_family ?? raw.taskFamily ?? 'CLASSIFICATION'
  );
  return {
    id,
    modelName,
    version: String(raw.version ?? '—'),
    modelType,
    taskFamily: normalizeTaskFamily(raw.task_family ?? raw.taskFamily ?? modelType),
    datasetSource: String(raw.dataset_source ?? raw.datasetSource ?? 'Not reported'),
    supportedAnatomy: String(
      raw.supported_anatomy ?? raw.supportedAnatomy ?? 'Not reported'
    ),
    deploymentStatus: String(
      raw.deployment_status ?? raw.deploymentStatus ?? 'Registered'
    ),
    evaluationStatus: String(
      raw.evaluation_status ?? raw.evaluationStatus ?? 'Pending'
    ),
    isAvailable: Boolean(raw.is_available ?? raw.isAvailable ?? true),
    availabilityNote: String(
      raw.availability_note ??
        raw.availabilityNote ??
        raw.deployment_status ??
        'Registered in FastAPI model registry'
    ),
    parameterNotes: String(
      raw.parameter_notes ??
        raw.parameterNotes ??
        raw.description ??
        'FastAPI-registered architecture'
    ),
    calibrationMethod:
      typeof (raw.calibration_method ?? raw.calibrationMethod) === 'string'
        ? String(raw.calibration_method ?? raw.calibrationMethod)
        : undefined,
    oodDetector:
      typeof (raw.ood_detector ?? raw.oodDetector) === 'string'
        ? String(raw.ood_detector ?? raw.oodDetector)
        : undefined,
    limitations:
      typeof raw.limitations === 'string' ? raw.limitations : undefined,
  };
}

export const modelService = {
  async listModels(): Promise<ModelDetailRecord[]> {
    if (!isBackendConfigured) {
      return [];
    }

    const raw = await authorizedApiFetch<
      Record<string, unknown> | Array<Record<string, unknown>>
    >('/api/models');

    const items = Array.isArray(raw)
      ? raw
      : Array.isArray(raw.models ?? raw.items)
        ? ((raw.models ?? raw.items) as Array<Record<string, unknown>>)
        : [];

    return items.map(mapModelDetail);
  },

  async getModelById(modelId: string): Promise<ModelDetailRecord> {
    const safeId = encodeURIComponent(modelId.trim());
    const raw = await authorizedApiFetch<Record<string, unknown>>(
      `/api/models/${safeId}`
    );
    const target = (raw.model ?? raw) as Record<string, unknown>;
    return mapModelDetail(target);
  },

  async checkApiHealth(): Promise<ApiHealthPayload> {
    const raw = await authorizedApiFetch<Record<string, unknown>>('/api/health');
    return {
      status: String(raw.status ?? 'ok'),
      detail:
        typeof raw.detail === 'string'
          ? raw.detail
          : typeof raw.message === 'string'
            ? raw.message
            : 'FastAPI /api/health responded normally',
      checkedAt:
        typeof raw.checked_at === 'string'
          ? raw.checked_at
          : new Date().toISOString(),
    };
  },

  toAdminModelRecords(models: ModelDetailRecord[]): AdminModelRecord[] {
    return models.map((m) => ({
      id: m.id,
      modelName: m.modelName,
      version: m.version,
      modelType: m.modelType,
      datasetSource: m.datasetSource,
      supportedAnatomy: m.supportedAnatomy,
      deploymentStatus: m.deploymentStatus,
      evaluationStatus: m.evaluationStatus,
    }));
  },

  toResearcherModels(models: ModelDetailRecord[]): ModelArchitectureEntry[] {
    return models.map((m) => ({
      id: m.id,
      name: m.modelName,
      taskFamily: m.taskFamily,
      availabilityNote: m.availabilityNote,
      isAvailable: m.isAvailable,
      parameterNotes: m.parameterNotes,
    }));
  },
};
