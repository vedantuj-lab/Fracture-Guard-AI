import { AttentionReason } from '../../types/analysis';

export const ANALYSIS_REASON_STYLES: Record<AttentionReason, string> = {
  HIGH_UNCERTAINTY: 'text-[#F3B64C]',
  UNSUPPORTED_ANATOMY: 'text-[#FF5C67]',
  POOR_IMAGE_QUALITY: 'text-[#F3B64C]',
  PROCESSING_FAILURE: 'text-[#FF5C67]',
};
