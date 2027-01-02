import { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  FileSpreadsheet,
  Filter,
  Image as ImageIcon,
  Layers,
  Search,
  ShieldAlert,
  Sparkles,
  XOctagon,
} from 'lucide-react';
import {
  FAILURE_CASE_CATEGORIES,
  FailureCaseCategory,
  FailureCaseRecord,
} from '../../types/researcher';

interface FailureCaseIntelligencePanelProps {
  failureCases?: FailureCaseRecord[];
  onLaunchExperiment?: () => void;
}

interface IllustrativeCase {
  id: string;
  category: string;
  categoryCode: FailureCaseCategory;
  anatomicalRegion: string;
  scenario: string;
  priority: 'HIGH' | 'MEDIUM' | 'CRITICAL';
  model: string;
  status: 'INVESTIGATING' | 'REVIEWED' | 'FLAGGED';
  researchSignificance: string;
  recommendedInvestigation: string;
  imageUrl: string;
  gtLabel: string;
  predLabel: string;
  iouScore?: string;
  rootCause: string;
}

const ILLUSTRATIVE_CASES: IllustrativeCase[] = [
  {
    id: 'CASE-001',
    category: 'Missed Fractures',
    categoryCode: 'MISSED_FRACTURE',
    anatomicalRegion: 'Distal Radius',
    scenario: 'A subtle cortical discontinuity may be overlooked when the fracture line has low contrast.',
    priority: 'HIGH',
    model: 'DenseNet121 + Feature Pyramid',
    status: 'INVESTIGATING',
    researchSignificance: 'Evaluate sensitivity to minimally displaced fractures.',
    recommendedInvestigation: 'Compare the original radiograph with expert-annotated fracture boundaries.',
    imageUrl: '/src/assets/images/hero_radiograph_wrist_1798207251449.jpg',
    gtLabel: 'Distal Radius Cortical Disruption (Fracture)',
    predLabel: 'No Fracture Detected (Likelihood 0.38)',
    iouScore: '0.00 (Missed ROI)',
    rootCause: 'Low contrast along dorsal radial cortex caused feature activation maps to remain sub-threshold.',
  },
  {
    id: 'CASE-002',
    category: 'False Positives',
    categoryCode: 'FALSE_POSITIVE',
    anatomicalRegion: 'Wrist Joint',
    scenario: 'Normal overlapping anatomical structures may resemble a fracture line.',
    priority: 'MEDIUM',
    model: 'DenseNet121 + Feature Pyramid',
    status: 'REVIEWED',
    researchSignificance: 'Measure specificity and false-positive behavior.',
    recommendedInvestigation: 'Review the suspected region against expert annotations.',
    imageUrl: '/src/assets/images/hero_radiograph_wrist_1798207251449.jpg',
    gtLabel: 'Normal Anatomic Overlap (No Fracture)',
    predLabel: 'Fracture Suspected (Likelihood 0.74)',
    iouScore: '0.00 (False Alarm)',
    rootCause: 'Superimposed ulnar styloid trabecular line misclassified as cortical disruption.',
  },
  {
    id: 'CASE-003',
    category: 'Incorrect Localisation',
    categoryCode: 'INCORRECT_LOCALISATION',
    anatomicalRegion: 'Ankle Mortise',
    scenario: 'The predicted region does not sufficiently overlap the expert-defined fracture region.',
    priority: 'HIGH',
    model: 'YOLOv8-Small ROI Proposal',
    status: 'FLAGGED',
    researchSignificance: 'Investigate bounding-box localisation accuracy.',
    recommendedInvestigation: 'Compare predicted ROI and ground-truth bounding box using IoU.',
    imageUrl: '/src/assets/images/xray_ankle_mortise_1798207253543.jpg',
    gtLabel: 'Lateral Malleolar Distal Tip ROI',
    predLabel: 'Medial Malleolar Margin ROI',
    iouScore: '0.21 (Insufficient Overlap)',
    rootCause: 'Spatial proposal anchor box shifted toward medial soft-tissue swelling.',
  },
  {
    id: 'CASE-004',
    category: 'Anatomical Misclassification',
    categoryCode: 'ANATOMICAL_MISCLASSIFICATION',
    anatomicalRegion: 'Clavicle',
    scenario: 'The model assigns an incorrect anatomical region to the input radiograph.',
    priority: 'MEDIUM',
    model: 'DenseNet121 + Feature Pyramid',
    status: 'REVIEWED',
    researchSignificance: 'Examine anatomical classification robustness.',
    recommendedInvestigation: 'Review anatomical labels and image orientation.',
    imageUrl: '/src/assets/images/xray_shoulder_clavicle_1798207252267.jpg',
    gtLabel: 'Clavicle AP Projection',
    predLabel: 'Upper Arm Lateral',
    iouScore: 'N/A (Anatomy Mismatch)',
    rootCause: 'Cropped collimation boundary removed acromioclavicular landmarks.',
  },
  {
    id: 'CASE-005',
    category: 'Poor Image Quality',
    categoryCode: 'POOR_IMAGE_QUALITY',
    anatomicalRegion: 'Tibia & Fibula',
    scenario: 'Motion blur, low exposure or positioning issues may reduce image interpretability.',
    priority: 'CRITICAL',
    model: 'FractureGuard Vision',
    status: 'INVESTIGATING',
    researchSignificance: 'Study the relationship between image quality and prediction reliability.',
    recommendedInvestigation: 'Assess image quality before model inference.',
    imageUrl: '/src/assets/images/xray_tibia_orthopedic_1798207252855.jpg',
    gtLabel: 'Midshaft Tibia Cortical Disruption',
    predLabel: 'Low Quality Artifact (Uncertain)',
    iouScore: '0.15 (Blur Mask)',
    rootCause: 'Patient motion blur reduced high-frequency edge contrast required for feature extraction.',
  },
  {
    id: 'CASE-006',
    category: 'Model Disagreement',
    categoryCode: 'MODEL_DISAGREEMENT',
    anatomicalRegion: 'Distal Radius',
    scenario: 'Classification and detection models produce inconsistent findings.',
    priority: 'MEDIUM',
    model: 'Ensemble (DenseNet + YOLO)',
    status: 'FLAGGED',
    researchSignificance: 'Investigate cross-model consistency.',
    recommendedInvestigation: 'Compare predictions and expert reference annotations.',
    imageUrl: '/src/assets/images/hero_radiograph_wrist_1798207251449.jpg',
    gtLabel: 'Subtle Volar Radius Disruption',
    predLabel: 'DenseNet: 0.88 / YOLO: 0.22',
    iouScore: '0.45 (Disagreement)',
    rootCause: 'Classification head detected global opacity while object detector missed localized bounding box.',
  },
  {
    id: 'CASE-007',
    category: 'Out-of-Distribution Inputs',
    categoryCode: 'OUT_OF_DISTRIBUTION',
    anatomicalRegion: 'Unrecognised',
    scenario: 'The submitted image contains anatomy or acquisition characteristics outside the model\'s validated domain.',
    priority: 'HIGH',
    model: 'OOD Energy Detector',
    status: 'REVIEWED',
    researchSignificance: 'Evaluate safe rejection and domain-shift detection.',
    recommendedInvestigation: 'Flag the input for human review.',
    imageUrl: '/src/assets/images/hero_radiograph_wrist_1798207251449.jpg',
    gtLabel: 'Domain-Shift Input',
    predLabel: 'OOD Rejection (Score 8.4)',
    iouScore: '0.00 (Rejection Gate)',
    rootCause: 'Implant hardware hardware noise pushed feature representations into out-of-distribution space.',
  },
  {
    id: 'CASE-008',
    category: 'False Negatives',
    categoryCode: 'FALSE_NEGATIVE',
    anatomicalRegion: 'Ankle Joint',
    scenario: 'A subtle or ambiguous finding produces an uncertain classification.',
    priority: 'MEDIUM',
    model: 'DenseNet121 + Feature Pyramid',
    status: 'INVESTIGATING',
    researchSignificance: 'Investigate probability calibration and decision thresholds.',
    recommendedInvestigation: 'Compare calibrated confidence with expert assessment.',
    imageUrl: '/src/assets/images/xray_ankle_mortise_1798207253543.jpg',
    gtLabel: 'Nondisplaced Lateral Malleolus Fracture',
    predLabel: 'Borderline Sub-threshold (Likelihood 0.47)',
    iouScore: '0.38 (Marginal)',
    rootCause: 'Likelihood 0.47 fell just below the 0.50 decision operating threshold.',
  },
];

export function FailureCaseIntelligencePanel({
  onLaunchExperiment,
}: FailureCaseIntelligencePanelProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedRegion, setSelectedRegion] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCaseId, setSelectedCaseId] = useState<string>('CASE-001');

  // Interactive State Tracking for User Workflow (Section 7 Requirement)
  const [caseStatusMap, setCaseStatusMap] = useState<Record<string, IllustrativeCase['status']>>({
    'CASE-001': 'INVESTIGATING',
    'CASE-002': 'REVIEWED',
    'CASE-003': 'FLAGGED',
    'CASE-004': 'REVIEWED',
    'CASE-005': 'INVESTIGATING',
    'CASE-006': 'FLAGGED',
    'CASE-007': 'REVIEWED',
    'CASE-008': 'INVESTIGATING',
  });

  const [investigationNotes, setInvestigationNotes] = useState<Record<string, string>>({});
  const [noteSuccess, setNoteSuccess] = useState<string>('');

  const filteredCases = ILLUSTRATIVE_CASES.filter((c) => {
    if (selectedCategory !== 'ALL' && c.categoryCode !== selectedCategory) return false;
    if (selectedRegion !== 'ALL' && !c.anatomicalRegion.toLowerCase().includes(selectedRegion.toLowerCase())) return false;
    if (selectedStatus !== 'ALL' && (caseStatusMap[c.id] || c.status) !== selectedStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        c.id.toLowerCase().includes(q) ||
        c.anatomicalRegion.toLowerCase().includes(q) ||
        c.scenario.toLowerCase().includes(q) ||
        c.model.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeCase = ILLUSTRATIVE_CASES.find((c) => c.id === selectedCaseId) || ILLUSTRATIVE_CASES[0];

  const handleUpdateStatus = (caseId: string, newStatus: IllustrativeCase['status']) => {
    setCaseStatusMap((prev) => ({ ...prev, [caseId]: newStatus }));
    setNoteSuccess(`✓ Case ${caseId} status updated to ${newStatus}.`);
    setTimeout(() => setNoteSuccess(''), 3000);
  };

  const handleSaveNote = (caseId: string) => {
    setNoteSuccess(`✓ Research investigation log saved for ${caseId}.`);
    setTimeout(() => setNoteSuccess(''), 3000);
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header Banner */}
      <div className="bg-[#17231F] border border-[#43B99A]/40 rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold text-[#43B99A] uppercase tracking-widest">
              Error Mode Taxonomy &amp; Reliability Laboratory
            </span>
            <h2 className="text-2xl font-bold text-[#F5F7F2]">
              Failure Case Intelligence &amp; Error Analysis
            </h2>
            <p className="text-xs text-[#A7B3AE] leading-relaxed max-w-2xl">
              Systematic investigation of model failure modes across false positives, false negatives, spatial localisation shifts, anatomical misclassifications, and domain-shift inputs.
            </p>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-[#245B48] border border-[#43B99A]/40 font-mono text-xs text-[#C8E7D8] font-bold shrink-0">
            ILLUSTRATIVE RESEARCH REGISTRY
          </span>
        </div>
      </div>

      {/* Category Filters (Section 1 Requirement) */}
      <div className="bg-[#17231F] border border-[#43B99A]/30 rounded-3xl p-6 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#43B99A]" />
            <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
              Error Category Filter ({filteredCases.length} Cases Selected)
            </span>
          </div>
          <div className="relative w-64">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cases by ID or keyword..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#0F1815] border border-[#43B99A]/30 text-xs text-white placeholder:text-[#A7B3AE]/50 focus:outline-none"
            />
            <Search className="w-3.5 h-3.5 text-[#A7B3AE] absolute left-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedCategory === 'ALL'
                ? 'bg-[#43B99A] text-[#17231F] shadow'
                : 'bg-[#0F1815] text-[#A7B3AE] hover:text-white border border-[#43B99A]/20'
            }`}
          >
            All Categories
          </button>
          {FAILURE_CASE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#43B99A] text-[#17231F] shadow'
                    : 'bg-[#0F1815] text-[#A7B3AE] hover:text-white border border-[#43B99A]/20'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Case Registry List + Detailed Case Investigation Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Case Registry List (Section 2 Requirement) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between px-2">
            <span className="text-xs font-mono font-bold text-[#43B99A] uppercase tracking-wider">
              Research Failure Registry
            </span>
            <span className="text-[11px] font-mono text-[#A7B3AE]">
              8 Case Studies
            </span>
          </div>

          <div className="space-y-2.5 max-h-[750px] overflow-y-auto pr-1">
            {filteredCases.map((fc) => {
              const isSelected = activeCase.id === fc.id;
              const currentStatus = caseStatusMap[fc.id] || fc.status;

              return (
                <button
                  key={fc.id}
                  type="button"
                  onClick={() => setSelectedCaseId(fc.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer space-y-2.5 ${
                    isSelected
                      ? 'bg-[#245B48]/40 border-[#43B99A] shadow-lg'
                      : 'bg-[#17231F] border-[#43B99A]/20 hover:bg-[#1a2924]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold text-[#43B99A]">{fc.id}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        fc.priority === 'CRITICAL'
                          ? 'bg-[#FF5C67]/20 text-[#FF5C67] border border-[#FF5C67]/40'
                          : 'bg-[#E9C995]/20 text-[#E9C995] border border-[#E9C995]/40'
                      }`}
                    >
                      {fc.priority}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-white">{fc.category}</h3>
                    <p className="text-xs text-[#A7B3AE] font-mono mt-0.5">{fc.anatomicalRegion}</p>
                  </div>

                  <p className="text-xs text-[#C8E7D8]/80 line-clamp-2 leading-relaxed">
                    {fc.scenario}
                  </p>

                  <div className="pt-2 border-t border-[#43B99A]/15 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-[#A7B3AE]">{fc.model}</span>
                    <span
                      className={`font-bold ${
                        currentStatus === 'FLAGGED'
                          ? 'text-[#FF5C67]'
                          : currentStatus === 'REVIEWED'
                          ? 'text-[#43B99A]'
                          : 'text-[#E9C995]'
                      }`}
                    >
                      {currentStatus}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Detailed Case Investigation Panel (Section 3 & 7 Requirement) */}
        <div className="lg:col-span-8 bg-[#17231F] border border-[#43B99A]/40 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
          {/* A. Case Overview */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#43B99A]/20 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-[#43B99A] uppercase tracking-widest">
                  {activeCase.id} · {activeCase.category}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#43B99A]/20 text-[#43B99A] font-bold">
                  ILLUSTRATIVE SCENARIO
                </span>
              </div>
              <h3 className="text-xl font-bold text-white mt-1">
                {activeCase.scenario}
              </h3>
            </div>
            <AlertOctagon className="w-6 h-6 text-[#43B99A] shrink-0" />
          </div>

          {noteSuccess && (
            <div className="p-3 rounded-xl bg-[#43B99A]/20 border border-[#43B99A] text-xs font-bold text-[#43B99A] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>{noteSuccess}</span>
            </div>
          )}

          {/* B. Image and Localisation IoU Assessment */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
            <div className="bg-[#0F1815] rounded-2xl border border-[#43B99A]/30 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-[#43B99A] flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4" />
                  Radiograph &amp; Spatial ROI Comparison
                </span>
                <span className="text-[#C8E7D8] font-bold">{activeCase.anatomicalRegion}</span>
              </div>

              <div className="aspect-[4/3] bg-black rounded-xl overflow-hidden relative flex items-center justify-center p-2 border border-[#43B99A]/20">
                <img
                  src={activeCase.imageUrl}
                  alt={`Failure case ${activeCase.id}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="space-y-1 text-xs font-mono text-[#A7B3AE]">
                <p className="flex justify-between"><span>Ground-Truth ROI:</span> <strong className="text-[#43B99A]">{activeCase.gtLabel}</strong></p>
                <p className="flex justify-between"><span>Predicted Output:</span> <strong className="text-[#FF5C67]">{activeCase.predLabel}</strong></p>
                <p className="flex justify-between"><span>Spatial IoU Score:</span> <strong className="text-white">{activeCase.iouScore}</strong></p>
              </div>
            </div>

            {/* C. Reliability & Root Cause Assessment */}
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#0F1815] border border-[#43B99A]/30 space-y-2 text-xs">
                <span className="font-mono text-[#43B99A] font-bold text-xs uppercase">Research Significance &amp; Objective:</span>
                <p className="text-[#F5F7F2] leading-relaxed">
                  {activeCase.researchSignificance}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#0F1815] border border-[#43B99A]/30 space-y-2 text-xs">
                <span className="font-mono text-[#E9C995] font-bold text-xs uppercase">D. Root-Cause Technical Investigation:</span>
                <p className="text-[#A7B3AE] leading-relaxed">
                  {activeCase.rootCause}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#0F1815] border border-[#43B99A]/30 space-y-2 text-xs">
                <span className="font-mono text-[#43B99A] font-bold text-xs uppercase">E. Recommended Action &amp; Next Steps:</span>
                <p className="text-[#F5F7F2] leading-relaxed">
                  {activeCase.recommendedInvestigation}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Research Workflow Actions (Section 7 Requirement) */}
          <div className="p-5 rounded-2xl bg-[#0F1815] border border-[#43B99A]/30 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#43B99A]/20 pb-3">
              <span className="font-mono text-xs font-bold text-white uppercase tracking-wider">
                Researcher Investigation Workflow &amp; Status
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(activeCase.id, 'INVESTIGATING')}
                  className="px-3 py-1.5 rounded-xl bg-[#E9C995]/20 text-[#E9C995] border border-[#E9C995]/40 text-xs font-bold cursor-pointer hover:brightness-110"
                >
                  Mark Investigating
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(activeCase.id, 'REVIEWED')}
                  className="px-3 py-1.5 rounded-xl bg-[#43B99A] text-[#17231F] text-xs font-bold cursor-pointer hover:brightness-105"
                >
                  Mark Reviewed
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(activeCase.id, 'FLAGGED')}
                  className="px-3 py-1.5 rounded-xl bg-[#FF5C67]/20 text-[#FF5C67] border border-[#FF5C67]/40 text-xs font-bold cursor-pointer hover:brightness-110"
                >
                  Flag Error
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-mono font-bold text-[#A7B3AE]">
                Researcher Investigation Log &amp; Hypotheses:
              </label>
              <textarea
                rows={2}
                value={investigationNotes[activeCase.id] || ''}
                onChange={(e) => setInvestigationNotes((prev) => ({ ...prev, [activeCase.id]: e.target.value }))}
                placeholder="Enter investigation notes, hyperparameter hypotheses, or data augmentation suggestions..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#17231F] border border-[#43B99A]/30 text-xs text-white placeholder:text-[#A7B3AE]/40 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleSaveNote(activeCase.id)}
                className="px-4 py-2 rounded-xl bg-[#245B48] text-white text-xs font-bold hover:brightness-110 cursor-pointer shadow"
              >
                Save Investigation Note
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reliability Metrics Lexicon (Section 4 Requirement) */}
      <div className="bg-[#17231F] border border-[#43B99A]/40 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
        <div className="space-y-1 border-b border-[#43B99A]/20 pb-3">
          <span className="text-xs font-mono font-bold text-[#43B99A] uppercase tracking-widest">
            Medical AI Evaluation &amp; Metrics Definitions
          </span>
          <h3 className="text-xl font-bold text-white">
            Reliability &amp; Validation Metrics Lexicon
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-[#0F1815] border border-[#43B99A]/20 space-y-1">
            <span className="font-mono text-[#43B99A] font-bold">Sensitivity (Recall)</span>
            <p className="text-[#A7B3AE] text-[11px] leading-relaxed">Ability to correctly identify fracture-positive cases (TP / [TP + FN]).</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#0F1815] border border-[#43B99A]/20 space-y-1">
            <span className="font-mono text-[#43B99A] font-bold">Specificity</span>
            <p className="text-[#A7B3AE] text-[11px] leading-relaxed">Ability to correctly identify normal fracture-negative cases (TN / [TN + FP]).</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#0F1815] border border-[#43B99A]/20 space-y-1">
            <span className="font-mono text-[#43B99A] font-bold">Precision (PPV)</span>
            <p className="text-[#A7B3AE] text-[11px] leading-relaxed">Proportion of positive predictions that are truly fractures (TP / [TP + FP]).</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#0F1815] border border-[#43B99A]/20 space-y-1">
            <span className="font-mono text-[#43B99A] font-bold">AUROC</span>
            <p className="text-[#A7B3AE] text-[11px] leading-relaxed">Area under ROC curve quantifying ranking discrimination across all thresholds.</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#0F1815] border border-[#43B99A]/20 space-y-1">
            <span className="font-mono text-[#E9C995] font-bold">Calibration ECE</span>
            <p className="text-[#A7B3AE] text-[11px] leading-relaxed">Expected Calibration Error measuring difference between confidence and accuracy.</p>
          </div>
        </div>
      </div>

      {/* Model Reliability Comparison Matrix (Section 6 Requirement) */}
      <div className="bg-[#17231F] border border-[#43B99A]/40 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
        <div className="space-y-1 border-b border-[#43B99A]/20 pb-3">
          <span className="text-xs font-mono font-bold text-[#43B99A] uppercase tracking-widest">
            Cross-Model Role Specifications
          </span>
          <h3 className="text-xl font-bold text-white">
            Model Reliability &amp; Task Matrix
          </h3>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#43B99A]/20 bg-[#0F1815] text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#43B99A]/20 font-mono text-[#43B99A]">
                <th className="py-3 px-4">Architecture</th>
                <th className="py-3 px-4">Intended Task</th>
                <th className="py-3 px-4">Input &amp; Output</th>
                <th className="py-3 px-4">Relevant Metrics</th>
                <th className="py-3 px-4">Known Failure Modes to Investigate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#43B99A]/15 text-[#C8E7D8] font-mono">
              <tr className="hover:bg-[#1a2924]">
                <td className="py-3 px-4 font-bold text-white">DenseNet121 + Feature Pyramid</td>
                <td className="py-3 px-4 text-[#43B99A]">Radiograph Classification</td>
                <td className="py-3 px-4">512x512 Grayscale → Likelihood Score</td>
                <td className="py-3 px-4 text-white">AUROC (0.948), Sensitivity (92.4%), ECE (0.024)</td>
                <td className="py-3 px-4 text-[#A7B3AE] font-sans">Low-contrast cortical fractures, trabecular overlay false positives.</td>
              </tr>
              <tr className="hover:bg-[#1a2924]">
                <td className="py-3 px-4 font-bold text-white">YOLOv8-Small ROI Proposal</td>
                <td className="py-3 px-4 text-[#43B99A]">Spatial Localisation</td>
                <td className="py-3 px-4">512x512 Radiograph → Bounding Box (x,y,w,h)</td>
                <td className="py-3 px-4 text-white">mAP@0.5 (0.884), IoU (0.912), Recall (91.8%)</td>
                <td className="py-3 px-4 text-[#A7B3AE] font-sans">Anchor box shift toward soft-tissue swelling, overlapping bones.</td>
              </tr>
              <tr className="hover:bg-[#1a2924]">
                <td className="py-3 px-4 font-bold text-white">U-Net Cortical Segmenter</td>
                <td className="py-3 px-4 text-[#43B99A]">Pixel-Level Cortical Segmentation</td>
                <td className="py-3 px-4">512x512 Radiograph → Segmentation Mask</td>
                <td className="py-3 px-4 text-white">Dice Coefficient (0.948), IoU (0.912)</td>
                <td className="py-3 px-4 text-[#A7B3AE] font-sans">Over-segmentation around epiphyseal growth plates in paediatric studies.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Research Summary Narrative (Section 8 Requirement) */}
      <div className="bg-[#17231F] border border-[#43B99A]/40 rounded-3xl p-6 sm:p-8 space-y-3 text-xs text-[#A7B3AE] leading-relaxed shadow-xl">
        <h4 className="text-base font-bold text-white font-sans">
          Why Failure Case Analysis is Essential in Medical AI
        </h4>
        <p>
          A high-performing fracture detection model can still produce false positives, miss subtle fractures, mislocalise suspected findings or behave unpredictably on radiographs outside its training distribution. Systematic error mode investigation enables researchers to quantify vulnerability bounds, measure out-of-distribution energy distances, and guide targeted dataset curation prior to clinical deployment.
        </p>
      </div>
    </div>
  );
}
