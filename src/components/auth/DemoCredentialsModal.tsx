import { useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Microscope,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react';

interface DemoCredentialsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectDemo: (type: 'doctor' | 'researcher') => void;
}

export function DemoCredentialsModal({
  isOpen,
  onClose,
  onSelectDemo,
}: DemoCredentialsModalProps) {
  const [showDoctorPass, setShowDoctorDemoPass] = useState(false);
  const [showResearchPass, setShowResearchDemoPass] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (text: string, fieldId: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-[#100A08]/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-[#142635] border border-[#7DD3FC]/40 rounded-3xl p-6 sm:p-8 max-w-xl w-full space-y-6 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5 text-xs font-mono font-bold text-[#F5BD83] uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-[#F5BD83]" />
            <span>Demo Workspace Access &amp; Credentials</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close demo credentials modal"
            className="text-[#71838C] hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-[#AAB8C0] leading-relaxed">
          Select a pre-provisioned demo account to populate credentials and access live backend workspace environments.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* CARD 1: MEDICAL PROFESSIONAL DEMO */}
          <div className="p-5 rounded-2xl bg-[#0F1C19] border border-[#42B883]/40 space-y-4 shadow-lg flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#42B883] flex items-center gap-1.5 uppercase">
                  <Stethoscope className="w-4 h-4 text-[#42B883]" />
                  Medical Professional
                </span>
                <span className="text-[10px] font-mono text-[#E7C99A] px-2 py-0.5 rounded bg-[#174C3C]">
                  Clinical Role
                </span>
              </div>

              <div className="bg-[#171C1A] p-3 rounded-xl border border-[#42B883]/20 space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[#98A6A2]">Email:</span>
                  <div className="flex items-center gap-1 min-w-0">
                    <span className="text-white font-bold truncate">doctor.demo@fractureguard.ai</span>
                    <button
                      type="button"
                      onClick={() => handleCopy('doctor.demo@fractureguard.ai', 'doc-email')}
                      className="text-[#42B883] hover:text-white p-0.5 cursor-pointer"
                      title="Copy email"
                    >
                      {copiedField === 'doc-email' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-1">
                  <span className="text-[#98A6A2]">Password:</span>
                  <div className="flex items-center gap-1">
                    <span className="text-[#E7C99A] font-bold">
                      {showDoctorPass ? 'FGDoctor@2026' : '••••••••••••'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowDoctorDemoPass((prev) => !prev)}
                      className="text-[#42B883] hover:text-white p-0.5 cursor-pointer"
                      title={showDoctorPass ? 'Hide password' : 'Show password'}
                    >
                      {showDoctorPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy('FGDoctor@2026', 'doc-pass')}
                      className="text-[#42B883] hover:text-white p-0.5 cursor-pointer"
                      title="Copy password"
                    >
                      {copiedField === 'doc-pass' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectDemo('doctor')}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#167C68] to-[#42B883] text-white text-xs font-bold shadow hover:brightness-110 transition-all cursor-pointer"
            >
              Use This Account (Doctor)
            </button>
          </div>

          {/* CARD 2: RESEARCHER DEMO */}
          <div className="p-5 rounded-2xl bg-[#1C1721] border border-[#C47ACB]/40 space-y-4 shadow-lg flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#C47ACB] flex items-center gap-1.5 uppercase">
                  <Microscope className="w-4 h-4 text-[#C47ACB]" />
                  Researcher
                </span>
                <span className="text-[10px] font-mono text-[#F0B6C5] px-2 py-0.5 rounded bg-[#422344]">
                  Research Role
                </span>
              </div>

              <div className="bg-[#150e1c] p-3 rounded-xl border border-[#C47ACB]/20 space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[#71838C]">Email:</span>
                  <div className="flex items-center gap-1 min-w-0">
                    <span className="text-white font-bold truncate">researcher.demo@fractureguard.ai</span>
                    <button
                      type="button"
                      onClick={() => handleCopy('researcher.demo@fractureguard.ai', 'res-email')}
                      className="text-[#C47ACB] hover:text-white p-0.5 cursor-pointer"
                      title="Copy email"
                    >
                      {copiedField === 'res-email' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-1">
                  <span className="text-[#71838C]">Password:</span>
                  <div className="flex items-center gap-1">
                    <span className="text-[#F0B6C5] font-bold">
                      {showResearchPass ? 'FGResearch@2026' : '••••••••••••'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowResearchDemoPass((prev) => !prev)}
                      className="text-[#C47ACB] hover:text-white p-0.5 cursor-pointer"
                      title={showResearchPass ? 'Hide password' : 'Show password'}
                    >
                      {showResearchPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy('FGResearch@2026', 'res-pass')}
                      className="text-[#C47ACB] hover:text-white p-0.5 cursor-pointer"
                      title="Copy password"
                    >
                      {copiedField === 'res-pass' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectDemo('researcher')}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#422344] via-[#C47ACB] to-[#F0B6C5] text-white text-xs font-bold shadow hover:brightness-110 transition-all cursor-pointer"
            >
              Use This Account (Researcher)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
