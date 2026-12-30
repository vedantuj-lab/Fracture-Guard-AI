import { useMemo, useState } from 'react';
import {
  Eye,
  FileImage,
  FileText,
  Search,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  AnalysisRecord,
  PROCESSING_STATUS_LABELS,
  ProcessingStatus,
} from '../../types/analysis';

interface AnalysisHistoryTableProps {
  analyses: AnalysisRecord[];
  isLoading: boolean;
  isBackendConfigured: boolean;
  onViewDetails: (record: AnalysisRecord) => void;
  onOpenReport?: (record: AnalysisRecord) => void;
  onStartUpload?: () => void;
  title?: string;
}

const STATUS_STYLE: Record<ProcessingStatus, string> = {
  AWAITING_REVIEW: 'text-[#F3B64C]',
  COMPLETED: 'text-[#19B9A5]',
  PROCESSING: 'text-[#00C8E8]',
  FAILED: 'text-[#FF5C67]',
};

const DEFAULT_ANATOMICAL_REGIONS = [
  'Wrist',
  'Hand',
  'Forearm',
  'Shoulder / Clavicle',
  'Ankle',
  'Tibia / Fibula',
];

function toIsoDateOnly(ts: string): string {
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function AnalysisHistoryTable({
  analyses,
  isLoading,
  isBackendConfigured,
  onViewDetails,
  onOpenReport,
  onStartUpload,
  title = 'Analysis History',
}: AnalysisHistoryTableProps) {
  const [searchIdQuery, setSearchIdQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ProcessingStatus>(
    'ALL'
  );

  const regionOptions = useMemo(() => {
    const unique = new Set<string>(DEFAULT_ANATOMICAL_REGIONS);
    for (const item of analyses) {
      if (item.anatomicalRegion && item.anatomicalRegion.trim()) {
        unique.add(item.anatomicalRegion.trim());
      }
    }
    return Array.from(unique);
  }, [analyses]);

  const filteredAnalyses = useMemo(() => {
    const idQuery = searchIdQuery.trim().toLowerCase();
    return analyses.filter((item) => {
      if (
        idQuery &&
        !item.id.toLowerCase().includes(idQuery) &&
        !item.fileName.toLowerCase().includes(idQuery)
      ) {
        return false;
      }
      if (dateFilter && toIsoDateOnly(item.createdAt) !== dateFilter) {
        return false;
      }
      if (
        regionFilter !== 'ALL' &&
        item.anatomicalRegion.toLowerCase() !== regionFilter.toLowerCase()
      ) {
        return false;
      }
      if (statusFilter !== 'ALL' && item.processingStatus !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [analyses, dateFilter, regionFilter, searchIdQuery, statusFilter]);

  const hasActiveFilters =
    Boolean(searchIdQuery) ||
    Boolean(dateFilter) ||
    regionFilter !== 'ALL' ||
    statusFilter !== 'ALL';

  const handleResetFilters = () => {
    setSearchIdQuery('');
    setDateFilter('');
    setRegionFilter('ALL');
    setStatusFilter('ALL');
  };

  return (
    <section className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden">
      {/* Header & 4-Way Search/Filter Toolbar */}
      <div className="px-6 py-4 bg-[#0B1B2B] border-b border-[#F4F7FA]/10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-mono text-[#00C8E8]">
              Submitted Study Archive
            </p>
            <h2 className="text-base font-semibold text-[#F4F7FA] mt-0.5">
              {title}
            </h2>
          </div>
          <span className="text-xs font-mono text-[#9BAAB7] tabular-nums">
            {filteredAnalyses.length} of {analyses.length} record(s)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#9BAAB7] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchIdQuery}
              onChange={(e) => setSearchIdQuery(e.target.value)}
              placeholder="Search Analysis ID..."
              aria-label="Search by Analysis ID"
              className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-xs text-[#F4F7FA] placeholder:text-[#9BAAB7]/55 focus:border-[#00C8E8] focus:outline-none"
            />
          </div>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter by date"
            className="w-full px-3 py-2 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-xs text-[#F4F7FA] focus:border-[#00C8E8] focus:outline-none"
          />

          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            aria-label="Filter by anatomical region"
            className="w-full px-3 py-2 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-xs text-[#F4F7FA] focus:border-[#00C8E8] focus:outline-none"
          >
            <option value="ALL">All Anatomical Regions</option>
            {regionOptions.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'ALL' | ProcessingStatus)
              }
              aria-label="Filter by processing status"
              className="w-full px-3 py-2 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-xs text-[#F4F7FA] focus:border-[#00C8E8] focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="AWAITING_REVIEW">Awaiting Review</option>
              <option value="COMPLETED">Completed</option>
              <option value="PROCESSING">Processing</option>
              <option value="FAILED">Processing Issue</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                aria-label="Clear filters"
                className="p-2 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-[#9BAAB7] hover:text-[#F4F7FA] cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Table Body / Loading / Empty State */}
      {isLoading ? (
        <div className="p-6 space-y-3">
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="h-12 rounded-lg bg-[#071421]/70 animate-pulse"
            />
          ))}
        </div>
      ) : filteredAnalyses.length === 0 ? (
        <div className="px-6 py-12 text-center space-y-3">
          <div className="w-11 h-11 mx-auto rounded-xl bg-[#071421] border border-[#F4F7FA]/12 flex items-center justify-center text-[#9BAAB7]">
            <FileImage className="w-5 h-5" />
          </div>
          <h3 className="text-base font-semibold text-[#F4F7FA]">
            {analyses.length > 0
              ? 'No Matching Analysis Records'
              : isBackendConfigured
              ? 'No Analysis History Found'
              : 'No Backend Analyses Loaded'}
          </h3>
          <p className="text-xs text-[#9BAAB7] max-w-md mx-auto leading-relaxed">
            {analyses.length > 0
              ? 'No records matched your Analysis ID, date, anatomical region, or status filters.'
              : isBackendConfigured
              ? 'Submitted radiograph studies and generated reports will appear here once processed.'
              : 'Connect your FastAPI backend via VITE_API_BASE_URL to populate live analysis history. No synthetic records are generated.'}
          </p>
          {analyses.length > 0 && hasActiveFilters ? (
            <div className="pt-1">
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-4 py-2 rounded-lg border border-[#F4F7FA]/15 text-xs font-medium text-[#F4F7FA] hover:border-[#00C8E8]/50 cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            onStartUpload && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onStartUpload}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] text-[#071421] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Upload Radiograph</span>
                </button>
              </div>
            )
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#F4F7FA]/10 text-xs font-mono text-[#9BAAB7]">
                <th className="py-3.5 px-5 font-medium">Analysis ID</th>
                <th className="py-3.5 px-5 font-medium">Image Thumbnail</th>
                <th className="py-3.5 px-5 font-medium">Anatomical Region</th>
                <th className="py-3.5 px-5 font-medium">Processing Status</th>
                <th className="py-3.5 px-5 font-medium">Date</th>
                <th className="py-3.5 px-5 font-medium">Model Version</th>
                <th className="py-3.5 px-5 font-medium text-right">
                  View Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F7FA]/8 text-sm">
              {filteredAnalyses.map((item) => {
                const thumbUrl = item.outputs?.originalImageUrl || item.imageUrl;
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-[#142B40]/60 transition-colors"
                  >
                    <td className="py-3.5 px-5 font-mono text-xs text-[#00C8E8] tabular-nums whitespace-nowrap">
                      {item.id}
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2.5">
                        {thumbUrl ? (
                          <img
                            src={thumbUrl}
                            alt={item.fileName}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded object-cover border border-[#F4F7FA]/15 bg-[#040B13] shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded bg-[#071421] border border-[#F4F7FA]/12 flex items-center justify-center text-[#9BAAB7] shrink-0">
                            <FileImage className="w-4 h-4" />
                          </div>
                        )}
                        <span className="text-xs text-[#F4F7FA] truncate max-w-[150px]">
                          {item.fileName}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-xs text-[#F4F7FA]/90 whitespace-nowrap">
                      {item.anatomicalRegion}
                    </td>
                    <td className="py-3.5 px-5 text-xs font-medium whitespace-nowrap">
                      <span className={STATUS_STYLE[item.processingStatus]}>
                        {PROCESSING_STATUS_LABELS[item.processingStatus]}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 font-mono text-xs text-[#9BAAB7] tabular-nums whitespace-nowrap">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-5 font-mono text-xs text-[#9BAAB7] whitespace-nowrap">
                      {item.modelVersion || '—'}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onViewDetails(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#071421] hover:border-[#00C8E8]/50 border border-[#F4F7FA]/15 text-xs font-medium text-[#F4F7FA] transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#00C8E8]" />
                          <span>View</span>
                        </button>
                        {onOpenReport && (
                          <button
                            type="button"
                            onClick={() => onOpenReport(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#071421] hover:border-[#19B9A5]/50 border border-[#F4F7FA]/15 text-xs font-medium text-[#19B9A5] transition-colors cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Report</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
