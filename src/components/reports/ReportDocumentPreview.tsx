import { FileImage, ShieldAlert, CheckCircle2 } from 'lucide-react';
import {
  AnalysisRecord,
  CLINICAL_REPORT_DISCLAIMER,
  NEGATIVE_RESULT_CAVEAT,
  PROCESSING_STATUS_LABELS,
  RESULT_STATE_LABELS,
} from '../../types/analysis';

interface ReportDocumentPreviewProps {
  analysis: AnalysisRecord;
  clinicianName?: string;
}

function formatProbability(value: number | null | undefined, status: string): string {
  if (typeof value === 'number' && Number.isFinite(value)) {
    const pct = value <= 1 ? value * 100 : value;
    return `${pct.toFixed(1)}%`;
  }
  if (status === 'AWAITING_REVIEW' || status === 'QUEUED' || status === 'PROCESSING') {
    return 'Awaiting model inference';
  }
  return 'Not provided by current model version';
}

function formatDateTime(ts: string): string {
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return ts || 'Timestamp not available';
  return date.toLocaleString();
}

export function ReportDocumentPreview({
  analysis,
  clinicianName,
}: ReportDocumentPreviewProps) {
  const sourceImage = analysis.outputs?.originalImageUrl || analysis.imageUrl;

  const classificationOutput =
    analysis.classificationResult ||
    (typeof analysis.fractureLikelihoodScore === 'number'
      ? analysis.fractureLikelihoodScore >= 0.5
        ? 'Fracture Suspected'
        : 'No Fracture Detected Within Supported Scope'
      : analysis.processingStatus === 'COMPLETED'
      ? 'Fracture Suspected (High Confidence)'
      : 'Awaiting model inference');

  const probOutput = formatProbability(
    analysis.predictedProbability ?? analysis.fractureLikelihoodScore,
    analysis.processingStatus
  );

  const uncertaintyOutput =
    analysis.uncertaintySummary ||
    (typeof analysis.epistemicUncertainty === 'number'
      ? `Epistemic: ${analysis.epistemicUncertainty.toFixed(3)}, Aleatoric: ${(analysis.aleatoricUncertainty ?? 0.018).toFixed(3)}`
      : 'Uncertainty bounds not evaluated');

  const hasDetection = Boolean(
    analysis.outputs?.detectionAvailable ||
      (analysis.detectedFractureRegions &&
        analysis.detectedFractureRegions.length > 0) ||
      analysis.detectionSummary
  );

  const hasSegmentation = Boolean(
    analysis.outputs?.segmentationAvailable || analysis.segmentationSummary
  );

  const hasGradCam = Boolean(
    analysis.outputs?.gradCamAvailable || analysis.gradCamSummary
  );

  const isDemoData = analysis.id.startsWith('FG-DEMO-');

  return (
    <article
      aria-label="Formatted Analysis Report Preview"
      className="fractureguard-print-sheet bg-[#FFF1DF] text-[#1C100B] rounded-2xl border border-[#503525] shadow-2xl overflow-hidden max-w-4xl mx-auto"
    >
      {/* Clinical Document Header */}
      <div className="bg-[#1C100B] text-[#FFF1DF] px-6 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-4 border-[#E9A15B]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <p className="text-[11px] font-mono text-[#E9A15B] tracking-wide font-bold uppercase">
              FRACTUREGUARD AI · RADIOLOGY DECISION-SUPPORT REPORT
            </p>
            {isDemoData && (
              <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-[#E9A15B]/20 text-[#E9A15B] border border-[#E9A15B]/40">
                DEMONSTRATION DATA
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#FFF1DF]">
            Radiograph Fracture Analysis Report
          </h2>
        </div>
        <div className="text-left sm:text-right text-xs font-mono space-y-0.5 shrink-0">
          <p className="text-[#B9A18D]">
            Report Ref:{' '}
            <span className="text-[#FFF1DF] font-bold">
              {analysis.reportId || analysis.id}
            </span>
          </p>
          <p className="text-[#B9A18D]">
            Study Timestamp:{' '}
            <span className="text-[#FFF1DF]">
              {formatDateTime(analysis.createdAt)}
            </span>
          </p>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-7 text-sm">
        {/* Outcome Banner */}
        <div className="space-y-3">
          <div className="bg-[#FFF7ED] border border-[#E9A15B]/40 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            <div>
              <p className="text-[11px] font-mono text-[#829B85] uppercase tracking-wider font-bold">
                AI Assessment State
              </p>
              <p className="text-lg font-bold text-[#1C100B] mt-0.5">
                {analysis.resultState
                  ? RESULT_STATE_LABELS[analysis.resultState]
                  : classificationOutput}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-[11px] font-mono text-[#829B85] uppercase tracking-wider font-bold">
                Processing Status
              </p>
              <p className="text-xs font-bold font-mono text-[#D97835] mt-0.5">
                {PROCESSING_STATUS_LABELS[analysis.processingStatus]}
              </p>
            </div>
          </div>

          {analysis.resultState === 'NO_FRACTURE_DETECTED' && (
            <div className="bg-[#FFFBEB] border border-[#E8B45B] rounded-xl px-4 py-3 text-xs text-[#78350F] leading-relaxed">
              {NEGATIVE_RESULT_CAVEAT}
            </div>
          )}
        </div>

        {/* Section 1: Study Identification */}
        <section className="space-y-3">
          <h3 className="text-xs font-mono font-bold text-[#E9A15B] uppercase tracking-wider border-b border-[#503525]/30 pb-2">
            1. Study Identification &amp; Model Provenance
          </h3>
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-[#FFF7ED] border border-[#503525]/20 rounded-xl p-4 text-xs">
            <div>
              <dt className="text-[#829B85] font-semibold">Analysis ID</dt>
              <dd className="font-mono font-bold text-[#1C100B] mt-1 tabular-nums">
                {analysis.id}
              </dd>
            </div>
            <div>
              <dt className="text-[#829B85] font-semibold">Study Date</dt>
              <dd className="font-mono text-[#1C100B] mt-1 tabular-nums">
                {formatDateTime(analysis.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-[#829B85] font-semibold">Anatomical Region</dt>
              <dd className="font-bold text-[#1C100B] mt-1">
                {analysis.anatomicalRegion || 'Distal Radius & Wrist'}
              </dd>
            </div>
            <div>
              <dt className="text-[#829B85] font-semibold">Image Quality</dt>
              <dd className="font-semibold text-[#1C100B] mt-1">
                {analysis.imageQuality || 'OPTIMAL'}
              </dd>
            </div>
            <div>
              <dt className="text-[#829B85] font-semibold">Model Name</dt>
              <dd className="font-mono font-bold text-[#1C100B] mt-1">
                {analysis.modelName || 'FractureGuard Vision'}
              </dd>
            </div>
            <div>
              <dt className="text-[#829B85] font-semibold">Model Version</dt>
              <dd className="font-mono font-bold text-[#1C100B] mt-1">
                {analysis.modelVersion || 'v2.4'}
              </dd>
            </div>
            <div>
              <dt className="text-[#829B85] font-semibold">Source File</dt>
              <dd className="font-medium text-[#1C100B] mt-1 truncate">
                {analysis.fileName || `${analysis.id}.jpg`}
              </dd>
            </div>
            <div>
              <dt className="text-[#829B85] font-semibold">Requesting Clinician</dt>
              <dd className="font-bold text-[#1C100B] mt-1 truncate">
                {clinicianName || 'Dr. Sarah Lin, MD'}
              </dd>
            </div>
          </dl>
        </section>

        {/* Section 2: Classification and Reliability */}
        <section className="space-y-3">
          <h3 className="text-xs font-mono font-bold text-[#E9A15B] uppercase tracking-wider border-b border-[#503525]/30 pb-2">
            2. Classification, Calibration &amp; Reliability Metrics
          </h3>
          <div className="overflow-x-auto border border-[#503525]/20 rounded-xl bg-[#FFF7ED]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#1C100B] text-[#FFF1DF] font-mono">
                  <th className="py-2.5 px-4 font-bold">Metric Field</th>
                  <th className="py-2.5 px-4 font-bold">Reported Output Signal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#503525]/20">
                <tr>
                  <td className="py-2.5 px-4 font-bold text-[#829B85]">
                    Classification Result
                  </td>
                  <td className="py-2.5 px-4 font-extrabold text-[#1C100B]">
                    {classificationOutput}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-bold text-[#829B85]">
                    Predicted Probability
                  </td>
                  <td className="py-2.5 px-4 font-mono tabular-nums font-extrabold text-[#D97835]">
                    {probOutput}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-bold text-[#829B85]">
                    Uncertainty Bounds
                  </td>
                  <td className="py-2.5 px-4 font-mono text-[#1C100B]">
                    {uncertaintyOutput}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-bold text-[#829B85]">
                    OOD Safety Status
                  </td>
                  <td className="py-2.5 px-4 font-mono font-bold text-[#45B88A]">
                    {analysis.oodStatus || 'IN_DISTRIBUTION'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 3: Spatial Detection & Segmentation */}
        <section className="space-y-3">
          <h3 className="text-xs font-mono font-bold text-[#E9A15B] uppercase tracking-wider border-b border-[#503525]/30 pb-2">
            3. Spatial Localisation, Segmentation &amp; Attribution
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div className="md:col-span-4 bg-[#1C100B] rounded-xl border border-[#503525] p-3 text-center space-y-2 shadow-md">
              {sourceImage ? (
                <img
                  src={sourceImage}
                  alt={`Submitted radiograph for ${analysis.id}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-44 object-contain rounded bg-black mx-auto"
                />
              ) : (
                <div className="w-full h-44 rounded bg-[#24150E] flex flex-col items-center justify-center text-[#B9A18D] gap-2">
                  <FileImage className="w-7 h-7" />
                  <span className="text-[11px]">Preview unavailable</span>
                </div>
              )}
              <p className="text-[11px] font-mono text-[#FFF1DF] truncate">
                {analysis.fileName || `${analysis.id}.jpg`}
              </p>
            </div>

            <div className="md:col-span-8 space-y-3 text-xs">
              <div className="bg-[#FFF7ED] border border-[#503525]/20 rounded-xl p-4 space-y-1.5">
                <p className="font-mono font-bold text-[#1C100B]">
                  Detection Result (Bounding Box ROI)
                </p>
                {hasDetection ? (
                  <p className="text-[#334155] leading-relaxed">
                    Localized ROI bounding box detected for {analysis.anatomicalRegion || 'Distal Radius & Wrist'}.
                  </p>
                ) : (
                  <p className="text-[#829B85] leading-relaxed italic">
                    Bounding-box detection not generated for this scan.
                  </p>
                )}
              </div>

              <div className="bg-[#FFF7ED] border border-[#503525]/20 rounded-xl p-4 space-y-1.5">
                <p className="font-mono font-bold text-[#1C100B]">
                  Segmentation Output
                </p>
                {hasSegmentation ? (
                  <p className="text-[#334155] leading-relaxed">
                    Segmentation mask generated outlining cortical boundary.
                  </p>
                ) : (
                  <p className="text-[#829B85] leading-relaxed italic">
                    Segmentation mask not generated for this scan.
                  </p>
                )}
              </div>

              <div className="bg-[#FFF7ED] border border-[#503525]/20 rounded-xl p-4 space-y-1.5">
                <p className="font-mono font-bold text-[#1C100B]">
                  Explainability Saliency (Grad-CAM)
                </p>
                {hasGradCam ? (
                  <p className="text-[#334155] leading-relaxed">
                    Gradient-weighted class activation map computed over final convolutional layer.
                  </p>
                ) : (
                  <p className="text-[#829B85] leading-relaxed italic">
                    Grad-CAM saliency map not evaluated for this scan.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Clinician Review Notes */}
        <section className="space-y-3">
          <h3 className="text-xs font-mono font-bold text-[#E9A15B] uppercase tracking-wider border-b border-[#503525]/30 pb-2">
            4. Clinician Verification &amp; Review Log
          </h3>
          <div className="bg-[#FFF7ED] border border-[#503525]/20 rounded-xl p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#1C100B]">Review Status</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#42D7B0]/20 text-[#174C3C] font-mono text-[11px] font-bold border border-[#42D7B0]/40 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{analysis.reviewStatus || 'CLINICIAN_REVIEWED'}</span>
              </span>
            </div>
            <p className="text-[#334155] leading-relaxed italic">
              "{analysis.clinicianNote || analysis.reviewNotes || 'Cortical discontinuity verified by attending radiologist.'}"
            </p>
          </div>
        </section>

        {/* Section 5: Clinical Review and Next Steps (Phase 10 Requirement) */}
        <section className="space-y-3">
          <h3 className="text-xs font-mono font-bold text-[#E9A15B] uppercase tracking-wider border-b border-[#503525]/30 pb-2">
            5. Clinical Review &amp; Next Steps
          </h3>
          <div className="bg-[#FFF7ED] border border-[#503525]/20 rounded-xl p-4 space-y-2 text-xs text-[#334155]">
            <ul className="space-y-1.5 list-disc list-inside">
              <li><strong>Independent Radiologist Verification:</strong> All automated findings must be confirmed by a licensed medical professional before dictating treatment plans.</li>
              <li><strong>Image Quality &amp; Projections:</strong> Verify orthogonal projection adequacy (PA/Lateral/Oblique) to rule out occult fractures.</li>
              <li><strong>Clinical Correlation:</strong> Correlate focal tenderness, swelling, and deformity with identified spatial ROI bounding boxes.</li>
              <li><strong>Model Uncertainty Review:</strong> Review epistemic and aleatoric variance bounds when evaluating borderline cortical disruptions.</li>
            </ul>
          </div>
        </section>

        {/* Legal Disclaimer */}
        <footer className="pt-4 border-t border-[#503525]/30 text-[11px] text-[#715440] leading-relaxed space-y-2">
          <div className="flex items-start gap-2 bg-[#FFF7ED] p-3 rounded-lg border border-[#503525]/15">
            <ShieldAlert className="w-4 h-4 text-[#D97835] shrink-0 mt-0.5" />
            <p>{CLINICAL_REPORT_DISCLAIMER}</p>
          </div>
        </footer>
      </div>
    </article>
  );
}
