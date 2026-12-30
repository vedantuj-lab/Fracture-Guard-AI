import { useMemo, useState } from 'react';
import { Eye, FileImage, Search, UploadCloud } from 'lucide-react';
import {
  AnalysisRecord,
  PROCESSING_STATUS_LABELS,
  ProcessingStatus,
} from '../../types/analysis';

interface RecentAnalysesTableProps {
  analyses: AnalysisRecord[];
  isLoading: boolean;
  isBackendConfigured: boolean;
  onViewDetails: (record: AnalysisRecord) => void;
  onStartUpload?: () => void;
  title?: string;
  showSearchAndFilter?: boolean;
}

const STATUS_STYLE: Record<ProcessingStatus, string> = {
  AWAITING_REVIEW: 'text-[#F3B64C]',
  COMPLETED: 'text-[#19B9A5]',
  PROCESSING: 'text-[#00C8E8]',
  FAILED: 'text-[#FF5C67]',
};

export function RecentAnalysesTable({
  analyses,
  isLoading,
  isBackendConfigured,
  onViewDetails,
  onStartUpload,
  title = 'Recent Analyses',
  showSearchAndFilter = false,
}: RecentAnalysesTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ProcessingStatus>(
    'ALL'
  );

  const filteredAnalyses = useMemo(() => {
    return analyses.filter((item) => {
      const matchesStatus =
        statusFilter === 'ALL' || item.processingStatus === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.fileName.toLowerCase().includes(q) ||
        item.anatomicalRegion.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [analyses, searchQuery, statusFilter]);

  return (
    <section className="bg-[#102334] border border-[#F4F7FA]/12 rounded-xl overflow-hidden">
      <div className="px-6 py-4 bg-[#0B1B2B] border-b border-[#F4F7FA]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-mono text-[#00C8E8]">
            Radiology Reading Queue
          </p>
          <h2 className="text-base font-semibold text-[#F4F7FA] mt-0.5">
            {title}
          </h2>
        </div>

        {showSearchAndFilter && (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#9BAAB7] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by ID or region..."
                aria-label="Filter analyses"
                className="pl-8 pr-3 py-1.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-xs text-[#F4F7FA] placeholder:text-[#9BAAB7]/50 focus:border-[#00C8E8] focus:outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'ALL' | ProcessingStatus)
              }
              aria-label="Filter by processing status"
              className="px-3 py-1.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-xs text-[#F4F7FA] focus:border-[#00C8E8] focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="AWAITING_REVIEW">Awaiting Review</option>
              <option value="COMPLETED">Completed</option>
              <option value="PROCESSING">Processing</option>
              <option value="FAILED">Processing Issues</option>
            </select>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="p-6 space-y-3">
          {[1, 2, 3].map((row) => (
            <div
              key={row}
              className="h-11 rounded-lg bg-[#071421]/70 animate-pulse"
            />
          ))}
        </div>
      ) : filteredAnalyses.length === 0 ? (
        <div className="px-6 py-12 text-center space-y-3">
          <div className="w-11 h-11 mx-auto rounded-xl bg-[#071421] border border-[#F4F7FA]/12 flex items-center justify-center text-[#9BAAB7]">
            <FileImage className="w-5 h-5" />
          </div>
          <h3 className="text-base font-semibold text-[#F4F7FA]">
            {isBackendConfigured
              ? 'No Analyses Found'
              : 'No Backend Analyses Loaded'}
          </h3>
          <p className="text-xs text-[#9BAAB7] max-w-md mx-auto leading-relaxed">
            {isBackendConfigured
              ? 'Submitted radiographs and AI processing results will appear here once uploaded.'
              : 'Connect your FastAPI backend via VITE_API_BASE_URL to populate live clinical analysis records. No synthetic predictions are generated.'}
          </p>
          {onStartUpload && (
            <div className="pt-2">
              <button
                type="button"
                onClick={onStartUpload}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] text-[#071421] text-xs font-semibold transition-colors cursor-pointer"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Upload Radiograph</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#F4F7FA]/10 text-xs font-mono text-[#9BAAB7]">
                <th className="py-3.5 px-5 font-medium">Analysis ID</th>
                <th className="py-3.5 px-5 font-medium">Image</th>
                <th className="py-3.5 px-5 font-medium">Anatomical Region</th>
                <th className="py-3.5 px-5 font-medium">Processing Status</th>
                <th className="py-3.5 px-5 font-medium">Date</th>
                <th className="py-3.5 px-5 font-medium text-right">
                  View Details
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F7FA]/8 text-sm">
              {filteredAnalyses.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-[#142B40]/60 transition-colors"
                >
                  <td className="py-3.5 px-5 font-mono text-xs text-[#00C8E8] tabular-nums whitespace-nowrap">
                    {item.id}
                  </td>
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-2.5">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.fileName}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded object-cover border border-[#F4F7FA]/15 bg-[#040B13] shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded bg-[#071421] border border-[#F4F7FA]/12 flex items-center justify-center text-[#9BAAB7] shrink-0">
                          <FileImage className="w-4 h-4" />
                        </div>
                      )}
                      <span className="text-xs text-[#F4F7FA] truncate max-w-[160px]">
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
                  <td className="py-3.5 px-5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onViewDetails(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#071421] hover:border-[#00C8E8]/50 border border-[#F4F7FA]/15 text-xs font-medium text-[#F4F7FA] transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#00C8E8]" />
                      <span>View Details</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
