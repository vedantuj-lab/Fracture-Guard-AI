import { ChangeEvent, DragEvent, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileImage,
  Loader2,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { professionalService } from '../../services/professionalService';
import { AuthServiceError, isBackendConfigured } from '../../services/authService';
import { AnalysisRecord } from '../../types/analysis';

const ALLOWED_MIME_TYPES = new Set(['image/png', 'image/jpeg']);
const ALLOWED_EXTENSIONS = /\.(png|jpe?g)$/i;
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

interface XrayUploadCardProps {
  onAnalysisSubmitted?: (record: AnalysisRecord) => void;
  onSessionExpired?: () => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function XrayUploadCard({
  onAnalysisSubmitted,
  onSessionExpired,
}: XrayUploadCardProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageDimensions, setImageDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [anatomicalHint, setAnatomicalHint] = useState('auto');

  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const validateAndSelectFile = (file: File) => {
    setValidationError('');
    setSubmitError('');
    setSubmitSuccess('');
    setUploadProgress(0);

    const hasAllowedExtension = ALLOWED_EXTENSIONS.test(file.name);
    const hasAllowedMime = ALLOWED_MIME_TYPES.has(file.type);

    if (!hasAllowedExtension || !hasAllowedMime) {
      setValidationError(
        'Unsupported file format. Please upload a PNG, JPG, or JPEG radiograph image.'
      );
      return;
    }

    if (file.size === 0) {
      setValidationError('The selected file is empty.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setValidationError(
        'File exceeds the 25 MB upload limit. Please select a smaller PNG or JPEG radiograph.'
      );
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const nextUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(nextUrl);
    setImageDimensions(null);
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndSelectFile(file);
    }
    e.target.value = '';
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      validateAndSelectFile(file);
    }
  };

  const handleRemoveFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setImageDimensions(null);
    setValidationError('');
    setSubmitError('');
    setSubmitSuccess('');
    setUploadProgress(0);
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      setValidationError('Please select a radiograph file before submitting.');
      return;
    }

    setSubmitError('');
    setSubmitSuccess('');
    setIsUploading(true);
    setUploadProgress(25);

    const interval = setInterval(() => {
      setUploadProgress((prev) => (prev >= 85 ? 85 : prev + 15));
    }, 150);

    try {
      const record = await professionalService.uploadAnalysis(
        selectedFile,
        anatomicalHint
      );
      clearInterval(interval);
      setUploadProgress(100);
      setSubmitSuccess(
        `Study ${record.id} successfully registered and submitted to FastAPI processing pipeline.`
      );
      onAnalysisSubmitted?.(record);
    } catch (err) {
      clearInterval(interval);
      setUploadProgress(0);
      if (err instanceof AuthServiceError && err.code === 'SESSION_EXPIRED') {
        onSessionExpired?.();
        return;
      }
      setSubmitError(
        err instanceof AuthServiceError
          ? err.message
          : 'Failed to process radiograph. Verify FastAPI backend connection.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <section className="bg-[#24150E] border border-[#503525] rounded-2xl shadow-xl overflow-hidden text-[#FFF0DF]">
      <div className="bg-[#302018] border-b border-[#503525] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#FFF0DF]">
            Radiograph Study Intake &amp; Analysis
          </h2>
          <p className="text-xs text-[#B9A18D] mt-0.5">
            Submit DICOM / PNG / JPEG radiographs for AI-assisted fracture localisation and calibration.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#170D08] border border-[#503525] text-xs font-mono text-[#F2A65A]">
          <span className="w-2 h-2 rounded-full bg-[#F2A65A] animate-pulse" />
          {isBackendConfigured ? 'FastAPI Connected' : 'Demo Workspace'}
        </span>
      </div>

      <div className="p-6 space-y-5">
        <input
          ref={inputRef}
          type="file"
          accept=".png,.jpg,.jpeg,image/png,image/jpeg"
          onChange={handleFileInputChange}
          className="sr-only"
          aria-label="Upload radiograph file"
        />

        {!selectedFile ? (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
            className={`border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center transition-colors cursor-pointer ${
              isDragging
                ? 'border-[#F2A65A] bg-[#F2A65A]/10'
                : 'border-[#503525] bg-[#170D08]/70 hover:border-[#F2A65A]/60 hover:bg-[#170D08]'
            }`}
          >
            <div className="w-12 h-12 mx-auto rounded-xl bg-[#302018] border border-[#503525] flex items-center justify-center text-[#F2A65A] mb-4">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-[#FFF0DF]">
              Drag and drop a radiograph here, or browse files
            </p>
            <p className="text-xs text-[#B9A18D] mt-1.5 max-w-md mx-auto">
              Supports PNG, JPG, and JPEG images up to 25 MB. Anatomical features are extracted with resolution preservation.
            </p>
            <div className="mt-5">
              <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F2A65A] text-[#170D08] text-xs font-bold shadow hover:bg-[#D97835] transition-all">
                Select Radiograph
              </span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Image Preview Viewport */}
            <div className="md:col-span-5 bg-[#170D08] border border-[#503525] rounded-2xl overflow-hidden">
              <div className="aspect-[4/3] w-full flex items-center justify-center bg-[#170D08]">
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt={`Uploaded radiograph preview: ${selectedFile.name}`}
                    onLoad={(e) => {
                      const img = e.currentTarget;
                      setImageDimensions({
                        width: img.naturalWidth,
                        height: img.naturalHeight,
                      });
                    }}
                    className="w-full h-full object-contain"
                  />
                )}
              </div>
              <div className="px-3.5 py-2.5 bg-[#302018] border-t border-[#503525] flex items-center justify-between gap-2 text-[11px] font-mono text-[#B9A18D]">
                <span className="truncate">{selectedFile.name}</span>
                {imageDimensions && (
                  <span className="shrink-0 tabular-nums">
                    {imageDimensions.width}&times;{imageDimensions.height}px
                  </span>
                )}
              </div>
            </div>

            {/* File Metadata & Submission Controls */}
            <div className="md:col-span-7 space-y-4">
              <div className="bg-[#170D08] border border-[#503525] rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <FileImage className="w-5 h-5 text-[#F2A65A] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#FFF0DF] truncate">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs font-mono text-[#B9A18D]">
                      {selectedFile.type} · {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  disabled={isUploading}
                  aria-label="Remove selected radiograph"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E87979]/40 text-xs font-medium text-[#E87979] hover:bg-[#E87979]/10 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>

              <div>
                <label
                  htmlFor="anatomical-region-hint"
                  className="block text-xs font-semibold text-[#FFF0DF] mb-1.5"
                >
                  Anatomical Region Hint (Optional)
                </label>
                <select
                  id="anatomical-region-hint"
                  value={anatomicalHint}
                  onChange={(e) => setAnatomicalHint(e.target.value)}
                  disabled={isUploading}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#170D08] border border-[#503525] text-sm text-[#FFF0DF] focus:border-[#F2A65A] focus:outline-none"
                >
                  <option value="auto">
                    Auto-Detect via Anatomical Recognition
                  </option>
                  <option value="wrist_distal_radius">
                    Wrist / Distal Radius
                  </option>
                  <option value="hand_metacarpals">Hand / Phalanges</option>
                  <option value="forearm_elbow">Forearm / Elbow</option>
                  <option value="shoulder_clavicle">
                    Shoulder / Clavicle
                  </option>
                  <option value="tibia_fibula">Tibia &amp; Fibula</option>
                  <option value="ankle_foot">Ankle / Foot</option>
                </select>
              </div>

              {/* Upload Progress */}
              {(isUploading || uploadProgress > 0) && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[#B9A18D]">Upload Progress</span>
                    <span className="text-[#F2A65A] tabular-nums font-bold">
                      {uploadProgress}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#170D08] overflow-hidden border border-[#503525]">
                    <div
                      className="h-full bg-[#F2A65A] transition-all duration-200"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => void handleSubmit()}
                  disabled={isUploading}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#F2A65A] hover:bg-[#D97835] disabled:opacity-60 disabled:cursor-not-allowed text-[#170D08] text-sm font-bold transition-all cursor-pointer shadow-lg"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <span>Submit for Analysis</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={isUploading}
                  className="px-4 py-3 rounded-xl border border-[#503525] bg-[#302018] hover:bg-[#3d2a20] text-xs font-medium text-[#FFF0DF] transition-colors cursor-pointer disabled:opacity-50"
                >
                  Replace Image
                </button>
              </div>
            </div>
          </div>
        )}

        {validationError && (
          <div
            role="alert"
            className="bg-[#E87979]/10 border border-[#E87979]/40 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[#FFF0DF]"
          >
            <AlertCircle className="w-4 h-4 text-[#E87979] shrink-0 mt-0.5" />
            <span>{validationError}</span>
          </div>
        )}

        {submitError && (
          <div
            role="alert"
            className="bg-[#E8B45B]/10 border border-[#E8B45B]/40 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[#FFF0DF]"
          >
            <AlertCircle className="w-4 h-4 text-[#E8B45B] shrink-0 mt-0.5" />
            <span>{submitError}</span>
          </div>
        )}

        {submitSuccess && (
          <div
            role="status"
            className="bg-[#45B88A]/10 border border-[#45B88A]/40 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[#FFF0DF]"
          >
            <CheckCircle2 className="w-4 h-4 text-[#45B88A] shrink-0 mt-0.5" />
            <span>{submitSuccess}</span>
          </div>
        )}
      </div>
    </section>
  );
}
