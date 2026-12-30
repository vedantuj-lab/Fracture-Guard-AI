import {
  ChangeEvent,
  PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  Expand,
  Hand,
  Maximize,
  Minimize,
  RotateCw,
  RotateCcw,
  ScanLine,
  Trash2,
  UploadCloud,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface OriginalImageViewerPanelProps {
  imageUrl?: string;
  fileName?: string;
  onSelectLocalFile?: (file: File) => void;
  onClearLocalFile?: () => void;
  isLocalPreview?: boolean;
}

export function OriginalImageViewerPanel({
  imageUrl,
  fileName,
  onSelectLocalFile,
  onClearLocalFile,
  isLocalPreview = false,
}: OriginalImageViewerPanelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [panModeEnabled, setPanModeEnabled] = useState<boolean>(true);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragOrigin, setDragOrigin] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [fitToScreen, setFitToScreen] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [fallbackFullscreen, setFallbackFullscreen] = useState<boolean>(false);
  const [imageError, setImageError] = useState<boolean>(false);
  const [localValidationError, setLocalValidationError] = useState<string>('');

  useEffect(() => {
    setImageError(false);
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
    setFitToScreen(true);
  }, [imageUrl]);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () =>
      document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const handleZoomIn = () => {
    setFitToScreen(false);
    setZoom((prev) => Math.min(4, Number((prev + 0.25).toFixed(2))));
  };

  const handleZoomOut = () => {
    setFitToScreen(false);
    setZoom((prev) => Math.max(0.5, Number((prev - 0.25).toFixed(2))));
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleFitToScreen = () => {
    setFitToScreen(true);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleReset = () => {
    setFitToScreen(true);
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
  };

  const handleToggleFullscreen = useCallback(async () => {
    if (fallbackFullscreen) {
      setFallbackFullscreen(false);
      return;
    }
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        setIsFullscreen(false);
      }
      return;
    }
    if (containerRef.current?.requestFullscreen) {
      try {
        await containerRef.current.requestFullscreen();
      } catch {
        setFallbackFullscreen(true);
      }
    } else {
      setFallbackFullscreen(true);
    }
  }, [fallbackFullscreen]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!panModeEnabled || !imageUrl) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    setDragOrigin({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !panModeEnabled) return;
    setFitToScreen(false);
    setPan({
      x: Math.round(e.clientX - dragOrigin.x),
      y: Math.round(e.clientY - dragOrigin.y),
    });
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if not captured
      }
      setIsDragging(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validMime =
      file.type === 'image/png' || file.type === 'image/jpeg';
    const validExt = /\.(png|jpe?g)$/i.test(file.name);
    if (!validMime || !validExt) {
      setLocalValidationError(
        'Unsupported format. Select a PNG, JPG, or JPEG radiograph.'
      );
      return;
    }
    setLocalValidationError('');
    onSelectLocalFile?.(file);
  };

  const fullscreenActive = isFullscreen || fallbackFullscreen;

  return (
    <section
      ref={containerRef}
      aria-label="Original Image Viewer"
      className={`bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden flex flex-col ${
        fullscreenActive
          ? 'fixed inset-0 z-50 rounded-none border-none'
          : 'h-full'
      }`}
    >
      {/* Panel Header */}
      <div className="px-4 py-3 bg-[#0B1B2B] border-b border-[#F4F7FA]/10 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-mono text-[#00C8E8]">
            Left Panel · Original Image
          </p>
          <h2 className="text-sm font-semibold text-[#F4F7FA] truncate">
            {fileName || 'Unloaded Radiograph'}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isLocalPreview && onClearLocalFile && (
            <button
              type="button"
              onClick={onClearLocalFile}
              title="Remove local radiograph"
              aria-label="Remove local radiograph"
              className="p-1.5 rounded-md bg-[#071421] border border-[#FF5C67]/35 text-[#FF5C67] hover:bg-[#FF5C67]/10 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleToggleFullscreen()}
            title={fullscreenActive ? 'Exit full-screen' : 'Full-screen mode'}
            aria-label={
              fullscreenActive ? 'Exit full-screen mode' : 'Enter full-screen mode'
            }
            className="p-1.5 rounded-md bg-[#071421] border border-[#F4F7FA]/12 text-[#9BAAB7] hover:text-[#F4F7FA] transition-colors cursor-pointer"
          >
            {fullscreenActive ? (
              <Minimize className="w-3.5 h-3.5 text-[#00C8E8]" />
            ) : (
              <Maximize className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Viewer Toolbar */}
      <div className="px-3 py-2 bg-[#091826] border-b border-[#F4F7FA]/10 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={handleZoomIn}
          disabled={!imageUrl}
          title="Zoom in"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#102334] border border-[#F4F7FA]/10 text-xs text-[#F4F7FA] hover:border-[#00C8E8]/50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          <ZoomIn className="w-3.5 h-3.5 text-[#00C8E8]" />
          <span>Zoom In</span>
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          disabled={!imageUrl}
          title="Zoom out"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#102334] border border-[#F4F7FA]/10 text-xs text-[#F4F7FA] hover:border-[#00C8E8]/50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          <ZoomOut className="w-3.5 h-3.5 text-[#00C8E8]" />
          <span>Zoom Out</span>
        </button>
        <button
          type="button"
          onClick={() => setPanModeEnabled((prev) => !prev)}
          disabled={!imageUrl}
          aria-pressed={panModeEnabled}
          title="Toggle drag pan"
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
            panModeEnabled
              ? 'bg-[#00C8E8]/15 border-[#00C8E8]/50 text-[#00C8E8]'
              : 'bg-[#102334] border-[#F4F7FA]/10 text-[#9BAAB7]'
          }`}
        >
          <Hand className="w-3.5 h-3.5" />
          <span>Pan</span>
        </button>
        <button
          type="button"
          onClick={handleRotate}
          disabled={!imageUrl}
          title="Rotate 90 degrees"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#102334] border border-[#F4F7FA]/10 text-xs text-[#F4F7FA] hover:border-[#00C8E8]/50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          <RotateCw className="w-3.5 h-3.5 text-[#19B9A5]" />
          <span>Rotate</span>
        </button>
        <button
          type="button"
          onClick={handleFitToScreen}
          disabled={!imageUrl}
          title="Fit to screen"
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
            fitToScreen
              ? 'bg-[#19B9A5]/15 border-[#19B9A5]/45 text-[#19B9A5]'
              : 'bg-[#102334] border-[#F4F7FA]/10 text-[#F4F7FA]'
          }`}
        >
          <Expand className="w-3.5 h-3.5" />
          <span>Fit</span>
        </button>
        <button
          type="button"
          onClick={handleReset}
          disabled={!imageUrl}
          title="Reset view"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#102334] border border-[#F4F7FA]/10 text-xs text-[#9BAAB7] hover:text-[#F4F7FA] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Radiograph Viewport Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative flex-1 min-h-[340px] bg-[#040B13] overflow-hidden flex items-center justify-center select-none ${
          imageUrl && panModeEnabled
            ? isDragging
              ? 'cursor-grabbing'
              : 'cursor-grab'
            : 'cursor-default'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".png,.jpg,.jpeg,image/png,image/jpeg"
          onChange={handleFileChange}
          className="sr-only"
          aria-label="Load local PNG or JPEG radiograph"
        />

        {imageUrl && !imageError ? (
          <img
            src={imageUrl}
            alt={fileName ? `Original radiograph: ${fileName}` : 'Original radiograph'}
            referrerPolicy="no-referrer"
            draggable={false}
            onError={() => setImageError(true)}
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom}) rotate(${rotation}deg)`,
            }}
            className="max-w-full max-h-full object-contain transition-transform duration-100 ease-out"
          />
        ) : (
          <div className="p-6 text-center space-y-3 max-w-xs">
            <div className="w-12 h-12 mx-auto rounded-xl bg-[#102334] border border-[#F4F7FA]/12 flex items-center justify-center text-[#00C8E8]">
              <ScanLine className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-[#F4F7FA]">
              No Radiograph Loaded
            </p>
            <p className="text-xs text-[#9BAAB7] leading-relaxed">
              Open an analysis record from your FastAPI queue or load a local PNG, JPG, or JPEG radiograph to inspect it with zoom, pan, and rotation tools.
            </p>
            {onSelectLocalFile && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] text-[#071421] text-xs font-semibold transition-colors cursor-pointer"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Load PNG / JPG</span>
              </button>
            )}
            {localValidationError && (
              <p className="text-xs text-[#FF5C67]" role="alert">
                {localValidationError}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Bottom Telemetry Strip */}
      <div className="px-4 py-2.5 bg-[#0B1B2B] border-t border-[#F4F7FA]/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#9BAAB7]">
        <span className="tabular-nums">
          Zoom: {Math.round(zoom * 100)}% · Rotation: {rotation}&deg;
        </span>
        <span className="tabular-nums">
          Pan: ({pan.x}px, {pan.y}px)
        </span>
      </div>
    </section>
  );
}
