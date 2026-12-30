import { FileCheck2 } from 'lucide-react';
import {
  AnalysisRecord,
  ReliabilityPassport,
  RESULT_STATE_LABELS,
} from '../../types/analysis';

interface ReliabilityPassportCardProps {
  analysis: AnalysisRecord | null;
}

export function ReliabilityPassportCard({
  analysis,
}: ReliabilityPassportCardProps) {
  const rp: ReliabilityPassport | undefined = analysis?.reliabilityPassport;

  const rows: Array<{ label: string; value: string; mono?: boolean }> = [
    {
      label: 'Anatomical Recognition Status',
      value:
        rp?.anatomicalRecognitionStatus ||
        (analysis?.anatomicalRegion && analysis.anatomicalRegion !== 'Unassigned'
          ? analysis.anatomicalRegion
          : 'Not Available'),
    },
    {
      label: 'Image Quality Assessment',
      value:
        rp?.imageQualityAssessment || analysis?.imageQuality || 'Not Available',
    },
    {
      label: 'Model Agreement',
      value: rp?.modelAgreement || analysis?.modelAgreement || 'Not Available',
    },
    {
      label: 'Calibration Availability',
      value:
        rp?.calibrationAvailability ||
        (typeof analysis?.calibratedProbability === 'number'
          ? 'Calibrated probability available'
          : 'Not Available'),
    },
    {
      label: 'OOD Assessment',
      value: rp?.oodAssessment || analysis?.oodStatus || 'Not Available',
      mono: true,
    },
    {
      label: 'Localisation Availability',
      value:
        rp?.localisationAvailability ||
        (analysis?.outputs?.detectionAvailable ||
        analysis?.outputs?.segmentationAvailable
          ? [
              analysis.outputs.detectionAvailable ? 'Bounding-box ROI' : null,
              analysis.outputs.segmentationAvailable
                ? 'Segmentation mask'
                : null,
            ]
              .filter(Boolean)
              .join(' + ')
          : 'Not Available'),
    },
    {
      label: 'Uncertainty Assessment',
      value:
        rp?.uncertaintyAssessment ||
        analysis?.uncertaintySummary ||
        'Not Available',
    },
    {
      label: 'Model Version',
      value: rp?.modelVersion || analysis?.modelVersion || 'Not Available',
      mono: true,
    },
    {
      label: 'Final Analysis Status',
      value:
        rp?.finalAnalysisStatus ||
        (analysis?.resultState
          ? RESULT_STATE_LABELS[analysis.resultState]
          : 'Not Available'),
    },
  ];

  return (
    <section
      aria-label="Reliability Passport"
      className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden"
    >
      <div className="px-5 py-4 bg-[#0B1B2B] border-b border-[#F4F7FA]/10 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-[11px] font-mono text-[#19B9A5] tracking-wide">
            Reliability Passport · Model Audit Summary
          </p>
          <h2 className="text-base font-semibold text-[#F4F7FA]">
            Per-Study Reliability Report Card
          </h2>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-mono text-[#9BAAB7]">
          <FileCheck2 className="w-4 h-4 text-[#19B9A5]" />
          <span className="tabular-nums">
            {analysis?.id ? `Study ${analysis.id}` : 'No Study Selected'}
          </span>
        </div>
      </div>

      <div className="p-5">
        <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-[#F4F7FA]/10 border border-[#F4F7FA]/10 rounded-xl overflow-hidden">
          {rows.map((row) => {
            const isMissing = row.value === 'Not Available';
            return (
              <div
                key={row.label}
                className="bg-[#071421] p-4 flex flex-col justify-between gap-1.5"
              >
                <dt className="text-[11px] font-mono text-[#9BAAB7]">
                  {row.label}
                </dt>
                <dd
                  className={`text-xs leading-snug ${
                    isMissing
                      ? 'text-[#9BAAB7]/60 font-mono'
                      : 'text-[#F4F7FA] font-medium'
                  } ${row.mono ? 'font-mono' : ''}`}
                >
                  {row.value}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
