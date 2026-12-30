import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CoverageRiskPoint,
  CurvePoint,
  DetectionMetrics,
  ReliabilityBin,
  SegmentationMetrics,
} from '../../types/researcher';
import { ResearchEmptyState } from './ResearchEmptyState';

function shouldReduceMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface CurvePlotChartProps {
  title: string;
  xLabel: string;
  yLabel: string;
  points: CurvePoint[];
  strokeColor?: string;
  showDiagonal?: boolean;
  onLaunchExperiment?: () => void;
}

export function CurvePlotChart({
  title,
  xLabel,
  yLabel,
  points,
  strokeColor = '#00C8E8',
  showDiagonal = false,
  onLaunchExperiment,
}: CurvePlotChartProps) {
  if (!points || points.length === 0) {
    return (
      <ResearchEmptyState
        contextTitle={title}
        detail="Plots render directly from completed FastAPI evaluation runs."
        onLaunchExperiment={onLaunchExperiment}
      />
    );
  }

  return (
    <div className="bg-[#071421] border border-[#F4F7FA]/10 rounded-xl p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-mono text-[#00C8E8]">{title}</p>
        <p className="text-[11px] font-mono text-[#9BAAB7]">
          {yLabel} vs. {xLabel}
        </p>
      </div>
      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={points}
            margin={{ top: 10, right: 16, left: -12, bottom: 18 }}
          >
            <CartesianGrid stroke="#F4F7FA" strokeOpacity={0.08} strokeDasharray="3 3" />
            <XAxis
              dataKey="x"
              type="number"
              domain={[0, 1]}
              stroke="#9BAAB7"
              tick={{ fill: '#9BAAB7', fontSize: 11 }}
              label={{
                value: xLabel,
                position: 'insideBottom',
                offset: -10,
                fill: '#9BAAB7',
                fontSize: 11,
              }}
            />
            <YAxis
              type="number"
              domain={[0, 1]}
              stroke="#9BAAB7"
              tick={{ fill: '#9BAAB7', fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0B1B2B',
                border: '1px solid rgba(244,247,250,0.15)',
                borderRadius: '8px',
                fontSize: '12px',
                color: '#F4F7FA',
              }}
            />
            {showDiagonal && (
              <ReferenceLine
                segment={[
                  { x: 0, y: 0 },
                  { x: 1, y: 1 },
                ]}
                stroke="#9BAAB7"
                strokeDasharray="4 4"
                strokeOpacity={0.5}
              />
            )}
            <Line
              type="monotone"
              dataKey="y"
              stroke={strokeColor}
              strokeWidth={2.2}
              dot={false}
              isAnimationActive={!shouldReduceMotion()}
              animationDuration={550}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function CoverageRiskChart({
  points,
  onLaunchExperiment,
}: {
  points: CoverageRiskPoint[];
  onLaunchExperiment?: () => void;
}) {
  if (!points || points.length === 0) {
    return (
      <ResearchEmptyState
        contextTitle="Coverage–Risk Curve (Selective Prediction)"
        detail="Coverage-risk curves render directly from completed uncertainty/selective-abstention runs."
        onLaunchExperiment={onLaunchExperiment}
      />
    );
  }

  return (
    <div className="bg-[#071421] border border-[#F4F7FA]/10 rounded-xl p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-mono text-[#19B9A5]">
          Coverage&ndash;Risk Curve
        </p>
        <p className="text-[11px] font-mono text-[#9BAAB7]">
          Selective Risk vs. Retained Coverage
        </p>
      </div>
      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={points}
            margin={{ top: 10, right: 16, left: -12, bottom: 18 }}
          >
            <CartesianGrid stroke="#F4F7FA" strokeOpacity={0.08} strokeDasharray="3 3" />
            <XAxis
              dataKey="coverage"
              type="number"
              domain={[0, 1]}
              stroke="#9BAAB7"
              tick={{ fill: '#9BAAB7', fontSize: 11 }}
              label={{
                value: 'Coverage (Retained Studies)',
                position: 'insideBottom',
                offset: -10,
                fill: '#9BAAB7',
                fontSize: 11,
              }}
            />
            <YAxis
              type="number"
              domain={[0, 'auto']}
              stroke="#9BAAB7"
              tick={{ fill: '#9BAAB7', fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0B1B2B',
                border: '1px solid rgba(244,247,250,0.15)',
                borderRadius: '8px',
                fontSize: '12px',
                color: '#F4F7FA',
              }}
            />
            <Area
              type="monotone"
              dataKey="risk"
              stroke="#F3B64C"
              fill="#F3B64C"
              fillOpacity={0.18}
              strokeWidth={2.2}
              isAnimationActive={!shouldReduceMotion()}
              animationDuration={550}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

interface ConfusionMatrixViewProps {
  matrix: number[][] | null | undefined;
  labels?: string[];
  onLaunchExperiment?: () => void;
}

export function ConfusionMatrixView({
  matrix,
  labels = ['No Fracture', 'Fracture'],
  onLaunchExperiment,
}: ConfusionMatrixViewProps) {
  if (!matrix || matrix.length === 0) {
    return (
      <ResearchEmptyState
        contextTitle="Confusion Matrix"
        detail="Matrix counts populate from completed FastAPI validation evaluations."
        onLaunchExperiment={onLaunchExperiment}
      />
    );
  }

  return (
    <div className="bg-[#071421] border border-[#F4F7FA]/10 rounded-xl p-4 space-y-3 overflow-x-auto">
      <p className="text-xs font-mono text-[#00C8E8]">Confusion Matrix</p>
      <table className="w-full text-center border-collapse text-xs">
        <thead>
          <tr className="border-b border-[#F4F7FA]/10 text-[#9BAAB7] font-mono">
            <th className="py-2 px-3 text-left">Actual \ Predicted</th>
            {labels.map((label) => (
              <th key={label} className="py-2 px-3">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F4F7FA]/8">
          {matrix.map((row, rowIdx) => (
            <tr key={rowIdx}>
              <td className="py-2.5 px-3 text-left font-medium text-[#F4F7FA]">
                {labels[rowIdx] ?? `Class ${rowIdx}`}
              </td>
              {row.map((cell, colIdx) => (
                <td
                  key={colIdx}
                  className={`py-2.5 px-3 font-mono tabular-nums ${
                    rowIdx === colIdx
                      ? 'text-[#19B9A5] font-semibold'
                      : 'text-[#F3B64C]'
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface ReliabilityDiagramChartProps {
  bins: ReliabilityBin[];
  ece: number | null;
  brierScore: number | null;
  onLaunchExperiment?: () => void;
}

export function ReliabilityDiagramChart({
  bins,
  ece,
  brierScore,
  onLaunchExperiment,
}: ReliabilityDiagramChartProps) {
  if (!bins || bins.length === 0) {
    return (
      <ResearchEmptyState
        contextTitle="Reliability Diagram · ECE & Brier Score"
        detail="Calibration bins and reliability curves render when FastAPI calibration evaluations complete."
        onLaunchExperiment={onLaunchExperiment}
      />
    );
  }

  return (
    <div className="bg-[#071421] border border-[#F4F7FA]/10 rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs font-mono text-[#00C8E8]">Reliability Diagram</p>
        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
          <span className="text-[#9BAAB7]">
            ECE:{' '}
            <strong className="text-[#F4F7FA]">
              {ece !== null ? ece.toFixed(4) : '—'}
            </strong>
          </span>
          <span className="text-[#9BAAB7]">
            Brier:{' '}
            <strong className="text-[#F4F7FA]">
              {brierScore !== null ? brierScore.toFixed(4) : '—'}
            </strong>
          </span>
        </div>
      </div>

      <div className="w-full max-w-2xl h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={bins}
            margin={{ top: 10, right: 16, left: -12, bottom: 18 }}
          >
            <CartesianGrid stroke="#F4F7FA" strokeOpacity={0.08} strokeDasharray="3 3" />
            <XAxis
              dataKey="confidence"
              stroke="#9BAAB7"
              tick={{ fill: '#9BAAB7', fontSize: 11 }}
              label={{
                value: 'Predicted Confidence Bin',
                position: 'insideBottom',
                offset: -10,
                fill: '#9BAAB7',
                fontSize: 11,
              }}
            />
            <YAxis
              domain={[0, 1]}
              stroke="#9BAAB7"
              tick={{ fill: '#9BAAB7', fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0B1B2B',
                border: '1px solid rgba(244,247,250,0.15)',
                borderRadius: '8px',
                fontSize: '12px',
                color: '#F4F7FA',
              }}
            />
            <Bar
              dataKey="accuracy"
              fill="#00C8E8"
              fillOpacity={0.75}
              radius={[4, 4, 0, 0]}
              isAnimationActive={!shouldReduceMotion()}
              animationDuration={550}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function DetectionResultPanel({
  detection,
  onLaunchExperiment,
}: {
  detection?: DetectionMetrics;
  onLaunchExperiment?: () => void;
}) {
  if (!detection) {
    return (
      <ResearchEmptyState
        contextTitle="Detection Bounding Boxes · mAP & IoU"
        detail="Detection visualisations, mAP, and IoU render once a detector experiment completes on FastAPI."
        onLaunchExperiment={onLaunchExperiment}
      />
    );
  }

  return (
    <div className="bg-[#071421] border border-[#F4F7FA]/10 rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs font-mono text-[#00C8E8]">
          Bounding-Box Detection Evaluation
        </p>
        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
          <span className="text-[#9BAAB7]">
            mAP:{' '}
            <strong className="text-[#F4F7FA]">
              {detection.map !== null ? detection.map.toFixed(3) : '—'}
            </strong>
          </span>
          <span className="text-[#9BAAB7]">
            IoU:{' '}
            <strong className="text-[#F4F7FA]">
              {detection.iou !== null ? detection.iou.toFixed(3) : '—'}
            </strong>
          </span>
        </div>
      </div>

      {detection.sampleImageUrl ? (
        <div className="relative inline-block max-w-md bg-[#040B13] border border-[#F4F7FA]/12 rounded-lg overflow-hidden">
          <img
            src={detection.sampleImageUrl}
            alt="Detection sample radiograph"
            referrerPolicy="no-referrer"
            className="max-w-full h-auto"
          />
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            {detection.boxes.map((b) => (
              <rect
                key={b.id}
                x={b.x}
                y={b.y}
                width={b.width}
                height={b.height}
                fill="#FF5C67"
                fillOpacity="0.12"
                stroke="#FF5C67"
                strokeWidth="0.7"
              />
            ))}
          </svg>
        </div>
      ) : (
        <p className="text-xs text-[#9BAAB7]">
          No sample bounding-box preview image attached to this experiment.
        </p>
      )}
    </div>
  );
}

export function SegmentationComparisonGrid({
  segmentation,
  onLaunchExperiment,
}: {
  segmentation?: SegmentationMetrics;
  onLaunchExperiment?: () => void;
}) {
  if (!segmentation) {
    return (
      <ResearchEmptyState
        contextTitle="Segmentation Mask Comparison · Dice & IoU"
        detail="Original image, ground-truth mask, predicted mask, Dice, and IoU render from completed segmentation runs."
        onLaunchExperiment={onLaunchExperiment}
      />
    );
  }

  const panels = [
    { label: 'Original Image', url: segmentation.originalImageUrl },
    { label: 'Ground-Truth Mask', url: segmentation.groundTruthMaskUrl },
    { label: 'Predicted Mask', url: segmentation.predictedMaskUrl },
  ];

  return (
    <div className="bg-[#071421] border border-[#F4F7FA]/10 rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs font-mono text-[#19B9A5]">
          Segmentation Evaluation
        </p>
        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
          <span className="text-[#9BAAB7]">
            Dice:{' '}
            <strong className="text-[#F4F7FA]">
              {segmentation.dice !== null ? segmentation.dice.toFixed(3) : '—'}
            </strong>
          </span>
          <span className="text-[#9BAAB7]">
            IoU:{' '}
            <strong className="text-[#F4F7FA]">
              {segmentation.iou !== null ? segmentation.iou.toFixed(3) : '—'}
            </strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {panels.map((p) => (
          <div
            key={p.label}
            className="bg-[#040B13] border border-[#F4F7FA]/12 rounded-lg overflow-hidden"
          >
            <div className="px-3 py-2 bg-[#0B1B2B] border-b border-[#F4F7FA]/10 text-xs font-mono text-[#F4F7FA]">
              {p.label}
            </div>
            <div className="aspect-square flex items-center justify-center p-3">
              {p.url ? (
                <img
                  src={p.url}
                  alt={p.label}
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-full object-contain"
                />
              ) : (
                <span className="text-xs text-[#9BAAB7]">Not returned</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
