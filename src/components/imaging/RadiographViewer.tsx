import { useState } from 'react';
import { Eye, Layers, Maximize2, RotateCcw, ScanLine, SlidersHorizontal } from 'lucide-react';
import { RADIOGRAPH_STUDIES, RadiographStudy } from '../../data/platformData';

type OverlayMode = 'original' | 'anatomy' | 'localisation' | 'uncertainty';

interface RadiographViewerProps {
  compact?: boolean;
  enableScanAnimation?: boolean;
  revealSequence?: boolean;
  initialOverlayMode?: OverlayMode;
}

export function RadiographViewer({
  compact = false,
  enableScanAnimation = true,
  revealSequence = true,
  initialOverlayMode = 'localisation',
}: RadiographViewerProps) {
  const [selectedStudyId, setSelectedStudyId] = useState<string>(RADIOGRAPH_STUDIES[0].id);
  const [overlayMode, setOverlayMode] = useState<OverlayMode>(initialOverlayMode);
  const [contrastLevel, setContrastLevel] = useState<number>(108);
  const [zoomed, setZoomed] = useState<boolean>(false);
  const [imageErrorIds, setImageErrorIds] = useState<Record<string, boolean>>({});

  const activeStudy: RadiographStudy =
    RADIOGRAPH_STUDIES.find((study) => study.id === selectedStudyId) ??
    RADIOGRAPH_STUDIES[0];

  const hasImageError = Boolean(imageErrorIds[activeStudy.id]);

  const handleResetView = () => {
    setContrastLevel(108);
    setZoomed(false);
    setOverlayMode(initialOverlayMode);
  };

  return (
    <div className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden shadow-2xl">
      {/* Top Workstation Bar */}
      <div className="px-4 py-3 bg-[#0B1B2B] border-b border-[#F4F7FA]/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <ScanLine className="w-4 h-4 text-[#00C8E8] shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#F4F7FA] truncate">
              {activeStudy.anatomy}
            </p>
            <p className="text-[11px] font-mono text-[#9BAAB7] truncate">
              {activeStudy.projection} · Illustrative Research Viewport
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoomed((prev) => !prev)}
            aria-label={zoomed ? 'Reset magnification' : 'Inspect focal magnification'}
            title={zoomed ? 'Reset magnification' : 'Magnify region'}
            className={`p-1.5 rounded-md border text-xs transition-colors cursor-pointer ${
              zoomed
                ? 'bg-[#00C8E8]/15 border-[#00C8E8]/50 text-[#00C8E8]'
                : 'bg-[#071421] border-[#F4F7FA]/10 text-[#9BAAB7] hover:text-[#F4F7FA]'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            aria-label="Reset imaging viewport controls"
            title="Reset viewport"
            className="p-1.5 rounded-md bg-[#071421] border border-[#F4F7FA]/10 text-[#9BAAB7] hover:text-[#F4F7FA] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Anatomical Study Switcher */}
      <div className="px-4 py-2.5 bg-[#091826] border-b border-[#F4F7FA]/8 flex items-center gap-1.5 overflow-x-auto">
        {RADIOGRAPH_STUDIES.map((study) => {
          const isSelected = study.id === activeStudy.id;
          return (
            <button
              key={study.id}
              type="button"
              onClick={() => setSelectedStudyId(study.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isSelected
                  ? 'bg-[#102334] text-[#00C8E8] border border-[#00C8E8]/40'
                  : 'text-[#9BAAB7] hover:text-[#F4F7FA] border border-transparent hover:bg-[#102334]/50'
              }`}
            >
              {study.label}
            </button>
          );
        })}
      </div>

      {/* Radiograph Viewport Stage */}
      <div className="relative bg-[#040B13] aspect-[4/3] w-full overflow-hidden select-none">
        {!hasImageError ? (
          <img
            src={activeStudy.imageSrc}
            alt={activeStudy.imageAlt}
            referrerPolicy="no-referrer"
            onError={() =>
              setImageErrorIds((prev) => ({ ...prev, [activeStudy.id]: true }))
            }
            style={{
              filter: `contrast(${contrastLevel}%) brightness(${
                overlayMode === 'uncertainty' ? 92 : 100
              }%)`,
              transform: zoomed ? 'scale(1.22)' : 'scale(1)',
            }}
            className={`w-full h-full object-cover transition-transform duration-300 ease-out ${
              revealSequence ? 'fg-xray-reveal' : ''
            }`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#071421] to-[#102334]">
            <ScanLine className="w-10 h-10 text-[#00C8E8] mb-3" />
            <p className="text-sm font-medium text-[#F4F7FA]">
              {activeStudy.anatomy}
            </p>
            <p className="text-xs text-[#9BAAB7] mt-1">
              {activeStudy.projection}
            </p>
          </div>
        )}

        {/* Subtle Atmospheric Diagnostic Scan Line */}
        {enableScanAnimation && (
          <div
            aria-hidden="true"
            className="fg-xray-scan pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-transparent via-[#00C8E8]/18 to-[#00C8E8]/35 border-b border-[#00C8E8]/45"
          />
        )}

        {/* Calibrated Coordinate Grid Corners */}
        <svg
          viewBox="0 0 100 75"
          preserveAspectRatio="none"
          className={`absolute inset-0 w-full h-full pointer-events-none transition-transform duration-300 ease-out ${
            zoomed ? 'scale-[1.22]' : 'scale-100'
          }`}
          aria-hidden="true"
        >
          {/* Subtle calibration corner brackets */}
          <path
            d="M 4 8 L 4 4 L 8 4 M 92 4 L 96 4 L 96 8 M 4 67 L 4 71 L 8 71 M 92 71 L 96 71 L 96 67"
            stroke="#9BAAB7"
            strokeOpacity="0.35"
            strokeWidth="0.35"
            fill="none"
          />

          {/* Overlay: Anatomical Recognition Landmarks */}
          {overlayMode === 'anatomy' &&
            activeStudy.anatomicalMarkers.map((marker) => {
              const svgY = (marker.y / 100) * 75;
              return (
                <g key={marker.label}>
                  <circle
                    cx={marker.x}
                    cy={svgY}
                    r="1.4"
                    fill="#00C8E8"
                    fillOpacity="0.25"
                    stroke="#00C8E8"
                    strokeWidth="0.45"
                  />
                  <line
                    x1={marker.x + 1.8}
                    y1={svgY}
                    x2={marker.x + 6}
                    y2={svgY - 2.5}
                    stroke="#00C8E8"
                    strokeWidth="0.35"
                    strokeOpacity="0.85"
                  />
                  <rect
                    x={marker.x + 6}
                    y={svgY - 5.2}
                    width={marker.label.length * 1.45 + 3}
                    height="4.4"
                    rx="0.8"
                    fill="#071421"
                    fillOpacity="0.88"
                    stroke="#00C8E8"
                    strokeOpacity="0.5"
                    strokeWidth="0.25"
                  />
                  <text
                    x={marker.x + 7.5}
                    y={svgY - 2.2}
                    fill="#F4F7FA"
                    fontSize="2.2"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {marker.label}
                  </text>
                </g>
              );
            })}

          {/* Overlay: Fracture Localisation ROI */}
          {overlayMode === 'localisation' && (() => {
            const boxY = (activeStudy.roiBox.y / 100) * 75;
            const boxH = (activeStudy.roiBox.height / 100) * 75;
            const { x, width, label } = activeStudy.roiBox;
            return (
              <g className={revealSequence ? 'fg-roi-reveal' : undefined}>
                <rect
                  x={x}
                  y={boxY}
                  width={width}
                  height={boxH}
                  fill="#FF5C67"
                  fillOpacity="0.09"
                  stroke="#FF5C67"
                  strokeWidth="0.5"
                  strokeDasharray="1.8 1.2"
                />
                {/* Crisp corner ticks */}
                <path
                  d={`M ${x} ${boxY + 3} L ${x} ${boxY} L ${x + 3} ${boxY}
                      M ${x + width - 3} ${boxY} L ${x + width} ${boxY} L ${x + width} ${boxY + 3}
                      M ${x} ${boxY + boxH - 3} L ${x} ${boxY + boxH} L ${x + 3} ${boxY + boxH}
                      M ${x + width - 3} ${boxY + boxH} L ${x + width} ${boxY + boxH} L ${x + width} ${boxY + boxH - 3}`}
                  stroke="#FF5C67"
                  strokeWidth="0.7"
                  fill="none"
                />
                <rect
                  x={x}
                  y={Math.max(2, boxY - 5.2)}
                  width={label.length * 1.45 + 3}
                  height="4.4"
                  rx="0.8"
                  fill="#071421"
                  fillOpacity="0.9"
                  stroke="#FF5C67"
                  strokeOpacity="0.75"
                  strokeWidth="0.3"
                />
                <text
                  x={x + 1.5}
                  y={Math.max(5.1, boxY - 2.2)}
                  fill="#F4F7FA"
                  fontSize="2.2"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {label}
                </text>
              </g>
            );
          })()}

          {/* Overlay: Epistemic Uncertainty Contours */}
          {overlayMode === 'uncertainty' && (
            <g>
              <defs>
                <radialGradient id="uncertaintyAmber" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#F3B64C" stopOpacity="0.45" />
                  <stop offset="65%" stopColor="#19B9A5" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#071421" stopOpacity="0" />
                </radialGradient>
              </defs>
              {activeStudy.uncertaintyContours.map((contour, idx) => {
                const cyScaled = (contour.cy / 100) * 75;
                const ryScaled = (contour.ry / 100) * 75;
                return (
                  <g key={idx}>
                    <ellipse
                      cx={contour.cx}
                      cy={cyScaled}
                      rx={contour.rx}
                      ry={ryScaled}
                      fill="url(#uncertaintyAmber)"
                      stroke={contour.intensity === 'primary' ? '#F3B64C' : '#19B9A5'}
                      strokeWidth="0.4"
                      strokeDasharray="1.2 1.2"
                      strokeOpacity="0.85"
                    />
                  </g>
                );
              })}
            </g>
          )}
        </svg>

        {/* Measured Bottom Contrast Scrim Readout */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071421]/95 via-[#071421]/70 to-transparent px-4 pt-8 pb-3 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-0.5">
            <p className="text-[11px] font-mono text-[#00C8E8]">
              {activeStudy.distributionState}
            </p>
            <p className="text-xs text-[#F4F7FA] leading-snug max-w-md">
              {activeStudy.clinicalFocus}
            </p>
          </div>
          <p className="text-[11px] font-mono text-[#9BAAB7] shrink-0">
            Concept Illustration · Non-Diagnostic
          </p>
        </div>
      </div>

      {/* Overlay Layer Controls + Contrast Windowing */}
      <div className="px-4 py-3 bg-[#0B1B2B] border-t border-[#F4F7FA]/10 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs text-[#9BAAB7] mr-1">
              <Layers className="w-3.5 h-3.5 text-[#00C8E8]" />
              Layer:
            </span>
            {(
              [
                { id: 'original', label: 'Original X-Ray' },
                { id: 'anatomy', label: 'Anatomical Landmarks' },
                { id: 'localisation', label: 'Fracture ROI' },
                { id: 'uncertainty', label: 'Uncertainty Envelope' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setOverlayMode(mode.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  overlayMode === mode.id
                    ? 'bg-[#00C8E8] text-[#071421] font-semibold'
                    : 'bg-[#102334] text-[#9BAAB7] hover:text-[#F4F7FA] border border-[#F4F7FA]/10'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          {!compact && (
            <div className="flex items-center gap-2 text-xs text-[#9BAAB7]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#19B9A5]" />
              <label htmlFor="radiograph-contrast" className="whitespace-nowrap">
                Window Contrast
              </label>
              <input
                id="radiograph-contrast"
                type="range"
                min={85}
                max={145}
                value={contrastLevel}
                onChange={(e) => setContrastLevel(Number(e.target.value))}
                className="w-20 accent-[#00C8E8] cursor-pointer"
              />
              <span className="font-mono tabular-nums text-[11px] text-[#F4F7FA] w-9 text-right">
                {contrastLevel}%
              </span>
            </div>
          )}
        </div>

        <div className="pt-2 border-t border-[#F4F7FA]/8 flex items-start gap-2 text-xs text-[#9BAAB7]">
          <Eye className="w-3.5 h-3.5 text-[#19B9A5] shrink-0 mt-0.5" />
          <span>{activeStudy.reliabilityNote}</span>
        </div>
      </div>
    </div>
  );
}
