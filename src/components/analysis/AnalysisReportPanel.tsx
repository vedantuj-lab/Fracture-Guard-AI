import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
  Printer,
  Save,
} from 'lucide-react';
import {
  AnalysisRecord,
  CLINICAL_REPORT_DISCLAIMER,
  PROCESSING_STATUS_LABELS,
  RESULT_STATE_LABELS,
} from '../../types/analysis';
import { professionalService } from '../../services/professionalService';
import { AuthServiceError } from '../../services/authService';
import { exportAnalysisReportPdf } from '../../utils/reportPdfExport';

interface AnalysisReportPanelProps {
  analysis: AnalysisRecord | null;
  isBackendConfigured: boolean;
  onSessionExpired?: () => void;
  onNoteSaved?: (note: string) => void;
}

export function AnalysisReportPanel({
  analysis,
  isBackendConfigured,
  onSessionExpired,
  onNoteSaved,
}: AnalysisReportPanelProps) {
  const [clinicianNote, setClinicianNote] = useState(
    analysis?.clinicianNote ?? ''
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState('');
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    setClinicianNote(analysis?.clinicianNote ?? '');
    setSaveSuccess('');
    setSaveError('');
  }, [analysis?.id, analysis?.clinicianNote]);

  const handleSaveNote = async () => {
    setSaveSuccess('');
    setSaveError('');

    if (!analysis) {
      setSaveError(
        'Select or submit a backend analysis study before saving a clinician review note.'
      );
      return;
    }

    if (!isBackendConfigured) {
      setSaveError(
        'FastAPI backend is not connected (VITE_API_BASE_URL is unset). Review notes persist once connected to the backend API.'
      );
      return;
    }

    if (!clinicianNote.trim()) {
      setSaveError('Enter a clinician review note before saving.');
      return;
    }

    setIsSaving(true);
    try {
      const res = await professionalService.saveClinicianReviewNote(
        analysis.id,
        clinicianNote
      );
      setSaveSuccess(res.message);
      onNoteSaved?.(clinicianNote.trim());
    } catch (err) {
      if (err instanceof AuthServiceError && err.code === 'SESSION_EXPIRED') {
        onSessionExpired?.();
        return;
      }
      setSaveError(
        err instanceof AuthServiceError
          ? err.message
          : 'Unable to save review note.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportJson = () => {
    if (!analysis) return;
    const exportPayload = {
      analysisId: analysis.id,
      fileName: analysis.fileName,
      anatomicalRegion: analysis.anatomicalRegion,
      processingStatus: analysis.processingStatus,
      resultState: analysis.resultState ?? null,
      classificationResult: analysis.classificationResult ?? null,
      predictedProbability: analysis.predictedProbability ?? null,
      calibratedProbability: analysis.calibratedProbability ?? null,
      uncertaintySummary: analysis.uncertaintySummary ?? null,
      oodStatus: analysis.oodStatus ?? null,
      modelName: analysis.modelName ?? null,
      modelVersion: analysis.modelVersion ?? null,
      humanReviewRecommendation: analysis.humanReviewRecommendation ?? null,
      clinicianNote: clinicianNote.trim() || null,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fractureguard-report-${analysis.id || 'study'}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = async () => {
    if (!analysis) return;
    setIsExportingPdf(true);
    try {
      await exportAnalysisReportPdf({
        ...analysis,
        clinicianNote: clinicianNote.trim() || analysis.clinicianNote,
      });
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <section
      aria-label="Analysis Report Panel"
      className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden"
    >
      <div className="px-6 py-4 bg-[#0B1B2B] border-b border-[#F4F7FA]/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <FileText className="w-4 h-4 text-[#00C8E8]" />
          <div>
            <p className="text-[11px] font-mono text-[#00C8E8]">
              Structured Documentation
            </p>
            <h2 className="text-base font-semibold text-[#F4F7FA]">
              Analysis Report Panel
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {analysis && (
            <Link
              to={`/professional/reports/${encodeURIComponent(analysis.id)}`}
              state={{
                record: {
                  ...analysis,
                  clinicianNote: clinicianNote.trim() || analysis.clinicianNote,
                },
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#071421] border border-[#00C8E8]/35 text-xs font-medium text-[#00C8E8] hover:border-[#19B9A5]/60"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Report Preview</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => void handleExportPdf()}
            disabled={!analysis || isExportingPdf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] text-xs font-semibold text-[#071421] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            {isExportingPdf ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>Export PDF</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            disabled={!analysis}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-xs font-medium text-[#F4F7FA] hover:border-[#00C8E8]/50 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[#00C8E8]" />
            <span>Print Report</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            disabled={!analysis}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-xs font-medium text-[#F4F7FA] hover:border-[#19B9A5]/50 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#19B9A5]" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Structured Report Summary */}
        <div className="lg:col-span-7 space-y-4">
          {analysis ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#071421] border border-[#F4F7FA]/10 rounded-xl p-4 text-xs">
                <div>
                  <p className="text-[#9BAAB7]">Analysis ID</p>
                  <p className="font-mono text-[#00C8E8] mt-1">{analysis.id}</p>
                </div>
                <div>
                  <p className="text-[#9BAAB7]">Processing Status</p>
                  <p className="text-[#F4F7FA] font-medium mt-1">
                    {PROCESSING_STATUS_LABELS[analysis.processingStatus]}
                  </p>
                </div>
                <div>
                  <p className="text-[#9BAAB7]">Result State</p>
                  <p className="text-[#F4F7FA] font-medium mt-1">
                    {analysis.resultState
                      ? RESULT_STATE_LABELS[analysis.resultState]
                      : 'Pending'}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-mono text-[#9BAAB7]">
                  Generated Findings Summary
                </p>
                <p className="text-sm text-[#F4F7FA]/90 leading-relaxed">
                  {analysis.findingsSummary ||
                    'No narrative summary returned by the backend for this record yet.'}
                </p>
              </div>
            </>
          ) : (
            <div className="bg-[#071421] border border-[#F4F7FA]/10 rounded-xl p-5 space-y-2">
              <p className="text-sm font-semibold text-[#F4F7FA]">
                No Backend Analysis Record Selected
              </p>
              <p className="text-xs text-[#9BAAB7] leading-relaxed">
                When an analysis is retrieved from FastAPI, this report panel consolidates anatomical classification, localisation coordinates, calibrated probability, uncertainty, OOD status, model version, and clinician sign-off notes.
              </p>
            </div>
          )}

          <p className="text-[11px] text-[#9BAAB7] leading-relaxed">
            {CLINICAL_REPORT_DISCLAIMER}
          </p>
        </div>

        {/* Clinician Verification Notes */}
        <div className="lg:col-span-5 space-y-3">
          <label
            htmlFor="clinician-review-note"
            className="block text-xs font-medium text-[#F4F7FA]"
          >
            Clinician Verification Notes
          </label>
          <textarea
            id="clinician-review-note"
            rows={4}
            value={clinicianNote}
            onChange={(e) => setClinicianNote(e.target.value)}
            placeholder="Record clinical correlation, orthogonal view observations, or sign-off notes..."
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm text-[#F4F7FA] placeholder:text-[#9BAAB7]/50 focus:border-[#00C8E8] focus:outline-none resize-y"
          />

          {saveError && (
            <div
              role="alert"
              className="bg-[#F3B64C]/10 border border-[#F3B64C]/40 rounded-lg p-3 flex items-start gap-2 text-xs text-[#F4F7FA]"
            >
              <AlertCircle className="w-4 h-4 text-[#F3B64C] shrink-0 mt-0.5" />
              <span>{saveError}</span>
            </div>
          )}

          {saveSuccess && (
            <div
              role="status"
              className="bg-[#19B9A5]/10 border border-[#19B9A5]/40 rounded-lg p-3 flex items-start gap-2 text-xs text-[#F4F7FA]"
            >
              <CheckCircle2 className="w-4 h-4 text-[#19B9A5] shrink-0 mt-0.5" />
              <span>{saveSuccess}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleSaveNote()}
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] disabled:opacity-60 text-[#071421] text-xs font-semibold transition-colors cursor-pointer"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Saving Note...</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Save Review Note</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
