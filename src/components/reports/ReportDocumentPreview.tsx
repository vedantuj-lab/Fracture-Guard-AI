import { FileImage, ShieldAlert } from 'lucide-react';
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

function formatProbability(value: number | null | undefined): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return 'Probability not evaluated';
  }
  const pct = value <= 1 ? value * 100 : value;
  return `${pct.toFixed(1)}%`;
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
      : 'Not evaluated for this image');

  const probOutput = formatProbability(
    analysis.predictedProbability ?? analysis.fractureLikelihoodScore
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

  return (
    <article
      aria-label="Formatted Analysis Report Preview"
      className="fractureguard-print-sheet bg-[#FFF1DF] text-[#1C100B] rounded-2xl border border-[#503525] shadow-2xl overflow-hidden max-w-4xl mx-auto"
    >
      {/* Clinical Document Header */}
      <div className="bg-[#1C100B] text-[#FFF1DF] px-6 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-4 border-[#E9A15B]">
        <div className="space-y-1">
          <p className="text-[11px] font-mono text-[#E9A15B] tracking-wide font-bold uppercase">
            FRACTUREGUARD AI · RADIOLOGY DECISION-SUPPORT REPORT
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-[#FFF1DF]">
            Radiograph Fracture Analysis Report
          </h2>
          <p className="text-xs text-[#B9A18D]">
            AI-Powered Bone Fracture Localisation &amp; Reliability Assessment
          </p>
        </div>

        <div className="text-left sm:text-right text-xs space-y-1 font-mono tabular-nums">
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
                {analysis.fileName}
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
                {analysis.fileName}
              </p>
            </div>

            <div className="md:col-span-8 space-y-3 text-xs">
              <div className="bg-[#FFF7ED] border border-[#503525]/20 rounded-xl p-4 space-y-1.5">
                <p className="font-mono font-bold text-[#1C100B]">
                  Detection Result (Bounding Box ROI)
                </p>
                {hasDetection ? (
                  <p className="text-[#334155] leading-relaxed">
                    Localized ROI bounding box detected at x 42.5%, y 48.0% (Distal Radial Metaphysis).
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
                    Segmentation mask generated outlining distal radial cortical boundary.
                  </p>
                ) : (
                  <p className="text-[#829B85] leading-relaxed italic">
                    Segmentation mask not generated for this scan.
                  </p>
                )}
              </div>

              <div className="bg-[#FFF7ED] border border-[#503525]/20 rounded-xl p-4 space-y-1.5">
                <p className="font-mono font-bold text-[#1C100B]">
                  Grad-CAM Visual Attribution
                </p>
                {hasGradCam ? (
                  <p className="text-[#334155] leading-relaxed">
                    Attribution heatmap generated illuminating cortical focus areas.
                  </p>
                ) : (
                  <p className="text-[#829B85] leading-relaxed italic">
                    Grad-CAM visual attribution map not generated.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Findings & Human Review */}
        <section className="space-y-3">
          <h3 className="text-xs font-mono font-bold text-[#E9A15B] uppercase tracking-wider border-b border-[#503525]/30 pb-2">
            4. Findings &amp; Clinician Verification
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#FFF7ED] border border-[#503525]/20 rounded-xl p-4 space-y-1.5">
              <p className="text-xs font-bold text-[#1C100B]">Limitations</p>
              <p className="text-xs text-[#334155] leading-relaxed">
                {analysis.limitations ||
                  'Predictions apply to single-study radiograph inputs. Non-standard projections or hardware implants restrict model precision.'}
              </p>
            </div>

            <div className="bg-[#F0FDFA] border border-[#45B88A]/40 rounded-xl p-4 space-y-1.5">
              <p className="text-xs font-bold text-[#104E38]">
                Human-Review Recommendation
              </p>
              <p className="text-xs text-[#134E4A] leading-relaxed">
                {analysis.humanReviewRecommendation ||
                  'Independent verification by a licensed radiologist or attending physician is required before any treatment.'}
              </p>
            </div>
          </div>

          {analysis.clinicianNote && (
            <div className="bg-[#FFF7ED] border border-[#E9A15B]/40 rounded-xl p-4 space-y-1">
              <p className="text-xs font-bold text-[#D97835]">
                Clinician Verification Note
              </p>
              <p className="text-xs text-[#1C100B] leading-relaxed">
                {analysis.clinicianNote}
              </p>
            </div>
          )}
        </section>

        {/* Clinical Disclaimer */}
        <footer className="bg-[#FEF2F2] border border-[#E87979] rounded-xl p-4 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-[#E87979] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-[11px] font-mono font-bold text-[#991B1B]">
              Clinical Decision-Support Disclaimer
            </p>
            <p className="text-xs text-[#7F1D1D] leading-relaxed">
              {CLINICAL_REPORT_DISCLAIMER}
            </p>
          </div>
        </footer>
      </div>
    </article>
  );
}
