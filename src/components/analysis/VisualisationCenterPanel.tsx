import { useEffect, useState } from 'react';
import {
  BoxSelect,
  Eye,
  Flame,
  Info,
  Layers,
  Lock,
  ScanLine,
} from 'lucide-react';
import { AnalysisOutputs } from '../../types/analysis';

type VisualisationTab =
  | 'original'
  | 'detection'
  | 'segmentation'
  | 'gradcam';

interface VisualisationCenterPanelProps {
  originalImageUrl?: string;
  fileName?: string;
  outputs?: AnalysisOutputs;
  isBackendConfigured: boolean;
}

export function VisualisationCenterPanel({
  originalImageUrl,
  fileName,
  outputs,
  isBackendConfigured,
}: VisualisationCenterPanelProps) {
  const originalAvailable = Boolean(
    outputs?.originalImageUrl || originalImageUrl
  );
  const detectionAvailable = Boolean(outputs?.detectionAvailable);
  const segmentationAvailable = Boolean(outputs?.segmentationAvailable);
  const gradCamAvailable = Boolean(outputs?.gradCamAvailable);

  const [activeTab, setActiveTab] = useState<VisualisationTab>('original');
  const [gradCamOpacity, setGradCamOpacity] = useState<number>(65);
  const [imageError, setImageError] = useState<boolean>(false);

  const resolvedImageUrl = outputs?.originalImageUrl || originalImageUrl;

  useEffect(() => {
    setImageError(false);
    // Automatically fall back to Original Image if current tab's output becomes unavailable
    if (activeTab === 'detection' && !detectionAvailable) {
      setActiveTab('original');
    } else if (activeTab === 'segmentation' && !segmentationAvailable) {
      setActiveTab('original');
    } else if (activeTab === 'gradcam' && !gradCamAvailable) {
      setActiveTab('original');
    }
  }, [
    resolvedImageUrl,
    activeTab,
    detectionAvailable,
    segmentationAvailable,
    gradCamAvailable,
  ]);

  const tabs: Array<{
    id: VisualisationTab;
    label: string;
    enabled: boolean;
    icon: typeof Eye;
    unavailableHint: string;
  }> = [
    {
      id: 'original',
      label: 'Original Image',
      enabled: originalAvailable,
      icon: Eye,
      unavailableHint: 'Load or select a radiograph first.',
    },
    {
      id: 'detection',
      label: 'Fracture Detection',
      enabled: detectionAvailable,
      icon: BoxSelect,
      unavailableHint:
        'Enabled only when FastAPI returns bounding-box detection outputs.',
    },
    {
      id: 'segmentation',
      label: 'Segmentation',
      enabled: segmentationAvailable,
      icon: Layers,
      unavailableHint:
        'Enabled only when FastAPI returns pixel-level segmentation masks.',
    },
    {
      id: 'gradcam',
      label: 'Grad-CAM',
      enabled: gradCamAvailable,
      icon: Flame,
      unavailableHint:
        'Enabled only when FastAPI returns Grad-CAM attribution heatmaps.',
    },
  ];

  return (
    <section
      aria-label="Visualisation Panel"
      className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden flex flex-col h-full"
    >
      {/* Header + Tabs */}
      <div className="px-4 pt-3 pb-2 bg-[#0B1B2B] border-b border-[#F4F7FA]/10 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-mono text-[#00C8E8]">
              Centre Panel · Visualisation
            </p>
            <h2 className="text-sm font-semibold text-[#F4F7FA]">
              Model Output Layers
            </h2>
          </div>
          <span className="text-[11px] font-mono text-[#9BAAB7]">
            {isBackendConfigured
              ? 'FastAPI Output Gated'
              : 'Awaiting FastAPI Outputs'}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Visualisation layer tabs"
          className="flex flex-wrap gap-1.5"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                disabled={!tab.enabled}
                title={tab.enabled ? tab.label : tab.unavailableHint}
                onClick={() => tab.enabled && setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  !tab.enabled
                    ? 'bg-[#071421]/60 border border-[#F4F7FA]/8 text-[#9BAAB7]/45 cursor-not-allowed'
                    : isSelected
                    ? 'bg-[#00C8E8] text-[#071421] font-semibold cursor-pointer'
                    : 'bg-[#102334] border border-[#F4F7FA]/12 text-[#9BAAB7] hover:text-[#F4F7FA] cursor-pointer'
                }`}
              >
                {!tab.enabled ? (
                  <Lock className="w-3 h-3 shrink-0" />
                ) : (
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Visualisation Viewport */}
      <div className="relative flex-1 min-h-[340px] bg-[#040B13] flex items-center justify-center overflow-hidden p-3">
        {resolvedImageUrl && !imageError ? (
          <div className="relative inline-flex items-center justify-center max-w-full max-h-full">
            <img
              src={resolvedImageUrl}
              alt={
                fileName
                  ? `${activeTab} visualisation for ${fileName}`
                  : 'Radiograph visualisation'
              }
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="max-w-full max-h-[420px] object-contain"
            />

            {/* Layer 2: Detection Bounding Boxes (strictly rectangular localisation ROIs) */}
            {activeTab === 'detection' &&
              detectionAvailable &&
              outputs?.detectionBoxes && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-label="Fracture detection bounding boxes"
                >
                  {outputs.detectionBoxes.map((box) => (
                    <g key={box.id}>
                      <rect
                        x={box.x}
                        y={box.y}
                        width={box.width}
                        height={box.height}
                        fill="#FF5C67"
                        fillOpacity="0.1"
                        stroke="#FF5C67"
                        strokeWidth="0.65"
                      />
                      <rect
                        x={box.x}
                        y={Math.max(1, box.y - 5.5)}
                        width={Math.min(98 - box.x, box.label.length * 1.9 + 3)}
                        height="5"
                        fill="#071421"
                        fillOpacity="0.92"
                        stroke="#FF5C67"
                        strokeWidth="0.3"
                      />
                      <text
                        x={box.x + 1.5}
                        y={Math.max(4.5, box.y - 2)}
                        fill="#F4F7FA"
                        fontSize="2.8"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {box.label}
                      </text>
                    </g>
                  ))}
                </svg>
              )}

            {/* Layer 3: Segmentation Masks (pixel mask or contour boundaries) */}
            {activeTab === 'segmentation' && segmentationAvailable && (
              <>
                {outputs?.segmentation?.maskImageUrl && (
                  <img
                    src={outputs.segmentation.maskImageUrl}
                    alt="Fracture segmentation mask overlay"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none opacity-65"
                  />
                )}
                {outputs?.segmentation?.contours && (
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    aria-label="Segmentation boundary contours"
                  >
                    {outputs.segmentation.contours.map((contour, index) => (
                      <polygon
                        key={`${contour.label}-${index}`}
                        points={contour.points}
                        fill="#19B9A5"
                        fillOpacity="0.28"
                        stroke="#19B9A5"
                        strokeWidth="0.6"
                      />
                    ))}
                  </svg>
                )}
              </>
            )}

            {/* Layer 4: Grad-CAM Heatmap Overlay (coarse spatial attribution, NOT segmentation) */}
            {activeTab === 'gradcam' &&
              gradCamAvailable &&
              outputs?.gradCam?.heatmapImageUrl && (
                <img
                  src={outputs.gradCam.heatmapImageUrl}
                  alt="Grad-CAM attribution heatmap overlay"
                  referrerPolicy="no-referrer"
                  style={{ opacity: gradCamOpacity / 100 }}
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                />
              )}
          </div>
        ) : (
          <div className="p-6 text-center space-y-2.5 max-w-sm">
            <ScanLine className="w-8 h-8 text-[#9BAAB7] mx-auto" />
            <p className="text-sm font-semibold text-[#F4F7FA]">
              Visualisation Layer Idle
            </p>
            <p className="text-xs text-[#9BAAB7] leading-relaxed">
              Load an image on the left or open a processed study from FastAPI. Detection, Segmentation, and Grad-CAM tabs unlock only when actual model outputs are returned.
            </p>
          </div>
        )}
      </div>

      {/* Grad-CAM Opacity Control (only visible when Grad-CAM output is active) */}
      {activeTab === 'gradcam' && gradCamAvailable && (
        <div className="px-4 py-2.5 bg-[#091826] border-t border-[#F4F7FA]/10 flex items-center justify-between gap-4 text-xs">
          <label htmlFor="gradcam-opacity" className="text-[#9BAAB7]">
            Grad-CAM Heatmap Opacity
          </label>
          <div className="flex items-center gap-2">
            <input
              id="gradcam-opacity"
              type="range"
              min={15}
              max={95}
              value={gradCamOpacity}
              onChange={(e) => setGradCamOpacity(Number(e.target.value))}
              className="w-28 accent-[#00C8E8] cursor-pointer"
            />
            <span className="font-mono tabular-nums text-[#F4F7FA] w-9 text-right">
              {gradCamOpacity}%
            </span>
          </div>
        </div>
      )}

      {/* Explicit Methodological Distinction Footer */}
      <div className="px-4 py-3.5 bg-[#0B1B2B] border-t border-[#F4F7FA]/10 space-y-2 text-[11px] leading-relaxed">
        <div className="flex items-center gap-1.5 text-[#00C8E8] font-mono">
          <Info className="w-3.5 h-3.5 shrink-0" />
          <span>Visualisation Layer Distinction</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[#9BAAB7]">
          <p>
            <span className="text-[#FF5C67] font-semibold">
              Detection Boxes:
            </span>{' '}
            Rectangular localisation ROIs around suspected fracture regions.
          </p>
          <p>
            <span className="text-[#19B9A5] font-semibold">
              Segmentation Masks:
            </span>{' '}
            Pixel-level boundaries outlining cortical or fracture contours.
          </p>
          <p>
            <span className="text-[#F3B64C] font-semibold">
              Grad-CAM Heatmaps:
            </span>{' '}
            Coarse classification attention only — never a precise segmentation mask.
          </p>
        </div>
      </div>
    </section>
  );
}
