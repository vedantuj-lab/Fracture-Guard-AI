import { ServerOff } from 'lucide-react';
import { isBackendConfigured } from '../../services/authService';

export function BackendConfigBanner() {
  if (isBackendConfigured) {
    return null;
  }

  return (
    <div
      role="status"
      className="bg-[#102334] border border-[#F3B64C]/40 rounded-xl p-4 flex items-start gap-3 text-left"
    >
      <ServerOff className="w-5 h-5 text-[#F3B64C] shrink-0 mt-0.5" />
      <div className="space-y-1 text-xs leading-relaxed">
        <p className="font-semibold text-[#F4F7FA]">
          Development Configuration State — FastAPI Backend Not Connected
        </p>
        <p className="text-[#9BAAB7]">
          <span className="font-mono text-[#F4F7FA]">VITE_API_BASE_URL</span> is not configured in this environment. Live credential verification and token issuance require a connected FastAPI authentication server.
        </p>
      </div>
    </div>
  );
}
