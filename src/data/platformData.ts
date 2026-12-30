export interface CoreTechnology {
  id: string;
  order: string;
  name: string;
  shortTitle: string;
  role: string;
  summary: string;
  clinicalSignificance: string;
  mechanism: string;
  outputSignal: string;
  accentColor: 'cyan' | 'teal' | 'coral' | 'amber';
}

export interface RadiographStudy {
  id: string;
  label: string;
  anatomy: string;
  projection: string;
  imageSrc: string;
  imageAlt: string;
  clinicalFocus: string;
  reliabilityNote: string;
  distributionState: 'In-Distribution Verified' | 'Elevated Epistemic Variance';
  roiBox: {
    x: number;
    y: number;
    width: number;
    height: number;
    label: string;
  };
  anatomicalMarkers: Array<{
    x: number;
    y: number;
    label: string;
  }>;
  uncertaintyContours: Array<{
    cx: number;
    cy: number;
    rx: number;
    ry: number;
    intensity: 'primary' | 'secondary';
  }>;
}

export interface WorkflowStage {
  step: string;
  title: string;
  subtitle: string;
  description: string;
  safeguard: string;
}

export const TEAM_INFO = {
  projectName: 'FractureGuard AI',
  projectTitle: 'AI-Powered Bone Fracture Detection and Analysis',
  tagline: 'Detecting Fractures. Understanding Uncertainty. Improving Reliability.',
  teamName: 'TECH DYNAMITES',
  teamLeader: {
    name: 'Vedant Dalvi',
    role: 'Team Leader · Platform Architecture & Reliability Research',
  },
  teamMember: {
    name: 'Prince Gupta',
    role: 'Team Member · Computer Vision & Clinical Interface Design',
  },
  researchImage: '/src/assets/images/research_radiology_lab_1798207254292.jpg',
};

export const CORE_TECHNOLOGIES: CoreTechnology[] = [
  {
    id: 'anatomical-recognition',
    order: '01',
    name: 'Anatomical Recognition',
    shortTitle: 'Anatomy Gate',
    role: 'Structural Region Identification',
    summary:
      'Identifies the skeletal region, projection orientation, and cortical bone boundaries prior to fracture evaluation.',
    clinicalSignificance:
      'Establishes anatomical context so downstream classifiers interpret trabecular patterns relative to region-specific bone morphology.',
    mechanism:
      'Multi-scale spatial encoder segments bone structures and verifies radiographic view orientation against expected skeletal landmarks.',
    outputSignal: 'Anatomical region taxonomy & view orientation check',
    accentColor: 'cyan',
  },
  {
    id: 'fracture-classification',
    order: '02',
    name: 'Fracture Classification',
    shortTitle: 'Detection',
    role: 'Suspected Fracture Screening',
    summary:
      'Evaluates radiographs for cortical discontinuity, hairline fissures, and trabecular disruption across diverse bone geometries.',
    clinicalSignificance:
      'Supports triage prioritization by flagging subtle fracture patterns that risk being overlooked under high-volume reading conditions.',
    mechanism:
      'High-resolution feature representation preserves fine cortical edge gradients without aggressive downsampling.',
    outputSignal: 'Calibrated fracture likelihood score & structural class',
    accentColor: 'teal',
  },
  {
    id: 'fracture-localisation',
    order: '03',
    name: 'Fracture Localisation',
    shortTitle: 'Localisation',
    role: 'Spatial Region Highlighting',
    summary:
      'Pinpoints the exact coordinates of suspected cortical disruption directly on the radiograph for rapid visual verification.',
    clinicalSignificance:
      'Replaces opaque image-level binary labels with spatial grounding so clinicians can inspect the precise region driving a prediction.',
    mechanism:
      'Region-proposal and multi-resolution spatial attention heads isolate focal fracture zones while suppressing background noise.',
    outputSignal: 'Spatial bounding coordinates & focal region mask',
    accentColor: 'coral',
  },
  {
    id: 'explainable-ai',
    order: '04',
    name: 'Explainable AI',
    shortTitle: 'Explainability',
    role: 'Human-Interpretable Attribution',
    summary:
      'Generates visual attribution overlays highlighting the specific radiographic textures and bone margins influencing the analysis.',
    clinicalSignificance:
      'Enables radiologists to audit whether model attention aligns with true cortical pathology rather than spurious radiographic artifacts.',
    mechanism:
      'Faithfulness-constrained gradient and perturbation attribution maps calibrated to clinical cortical structures.',
    outputSignal: 'Spatial saliency map & region-level rationale',
    accentColor: 'cyan',
  },
  {
    id: 'confidence-calibration',
    order: '05',
    name: 'Confidence Calibration',
    shortTitle: 'Calibration',
    role: 'Aligned Probability Scaling',
    summary:
      'Aligns raw neural network output scores with empirical likelihoods to mitigate silent overconfidence on borderline cases.',
    clinicalSignificance:
      'Raw deep-learning logits frequently output extreme probabilities even when evidence is weak; calibration restores meaningful probability interpretation.',
    mechanism:
      'Post-hoc temperature and reliability scaling validated against expected calibration error criteria.',
    outputSignal: 'Calibrated probability band & reliability flag',
    accentColor: 'teal',
  },
  {
    id: 'uncertainty-estimation',
    order: '06',
    name: 'Uncertainty Estimation',
    shortTitle: 'Uncertainty',
    role: 'Epistemic & Aleatoric Quantification',
    summary:
      'Quantifies both model knowledge gaps and intrinsic image ambiguity caused by motion blur, cast overlap, or suboptimal exposure.',
    clinicalSignificance:
      'Surfaces when a radiograph falls near a decision boundary, prompting cautious clinical review instead of presenting a false sense of certainty.',
    mechanism:
      'Stochastic forward passes and variance decomposition separate data noise from epistemic model uncertainty.',
    outputSignal: 'Predictive entropy & epistemic variance envelope',
    accentColor: 'amber',
  },
  {
    id: 'ood-detection',
    order: '07',
    name: 'Out-of-Distribution Detection',
    shortTitle: 'OOD Guard',
    role: 'Domain Shift & Anomaly Screening',
    summary:
      'Detects non-orthopedic inputs, unfamiliar hardware implants, extreme exposure artifacts, or unsupported anatomical projections.',
    clinicalSignificance:
      'Prevents silent failure modes by flagging or abstaining on inputs that fall outside the validated radiographic distribution.',
    mechanism:
      'Latent feature distance scoring and energy-based boundary checks screen incoming scans before diagnostic reporting.',
    outputSignal: 'In-distribution verification or abstention warning',
    accentColor: 'coral',
  },
];

export const RADIOGRAPH_STUDIES: RadiographStudy[] = [
  {
    id: 'distal-radius',
    label: 'Wrist · Distal Radius',
    anatomy: 'Distal Radius & Carpal Row',
    projection: 'PA Radiograph',
    imageSrc: '/src/assets/images/hero_radiograph_wrist_1798207251449.jpg',
    imageAlt: 'Orthopedic PA X-ray radiograph of human wrist and distal radius',
    clinicalFocus: 'Suspected transverse cortical discontinuity along distal radial metaphysis',
    reliabilityNote: 'In-distribution anatomy confirmed · Low epistemic variance around focal cortex',
    distributionState: 'In-Distribution Verified',
    roiBox: {
      x: 44,
      y: 41,
      width: 17,
      height: 29,
      label: 'Distal Radius ROI',
    },
    anatomicalMarkers: [
      { x: 54, y: 29, label: 'Ulnar Styloid' },
      { x: 36, y: 50, label: 'Carpal Alignment' },
      { x: 69, y: 56, label: 'Radial Diaphysis' },
    ],
    uncertaintyContours: [
      { cx: 52.5, cy: 55.5, rx: 8.5, ry: 12, intensity: 'primary' },
      { cx: 48, cy: 48, rx: 4.5, ry: 6, intensity: 'secondary' },
    ],
  },
  {
    id: 'tibia-fibula',
    label: 'Lower Leg · Tibia & Fibula',
    anatomy: 'Tibial & Fibular Shafts',
    projection: 'AP Radiograph',
    imageSrc: '/src/assets/images/xray_tibia_orthopedic_1798207252855.jpg',
    imageAlt: 'Orthopedic AP X-ray radiograph of human tibia and fibula',
    clinicalFocus: 'Cortical continuity screening across diaphyseal shafts and proximal plateau',
    reliabilityNote: 'In-distribution anatomy confirmed · Elevated review focus on distal syndesmosis',
    distributionState: 'In-Distribution Verified',
    roiBox: {
      x: 47,
      y: 44,
      width: 12,
      height: 22,
      label: 'Mid-Diaphysis ROI',
    },
    anatomicalMarkers: [
      { x: 52, y: 17, label: 'Tibial Plateau' },
      { x: 46, y: 49, label: 'Fibular Shaft' },
      { x: 54, y: 84, label: 'Distal Plafond' },
    ],
    uncertaintyContours: [
      { cx: 53, cy: 55, rx: 6, ry: 10, intensity: 'primary' },
      { cx: 51, cy: 76, rx: 5, ry: 6, intensity: 'secondary' },
    ],
  },
  {
    id: 'shoulder-clavicle',
    label: 'Shoulder · Glenohumeral',
    anatomy: 'Humeral Head & Clavicle',
    projection: 'AP External Rotation',
    imageSrc: '/src/assets/images/xray_shoulder_clavicle_1798207252267.jpg',
    imageAlt: 'Orthopedic AP X-ray radiograph of human shoulder joint and clavicle',
    clinicalFocus: 'Complex overlapping cortical margins across acromioclavicular & humeral neck zones',
    reliabilityNote: 'Overlapping thoracic structures elevate epistemic variance near glenoid rim',
    distributionState: 'Elevated Epistemic Variance',
    roiBox: {
      x: 27,
      y: 31,
      width: 21,
      height: 28,
      label: 'Humeral Neck ROI',
    },
    anatomicalMarkers: [
      { x: 64, y: 19, label: 'Distal Clavicle' },
      { x: 36, y: 45, label: 'Humeral Head' },
      { x: 52, y: 49, label: 'Glenoid Margin' },
    ],
    uncertaintyContours: [
      { cx: 38, cy: 45, rx: 10, ry: 12, intensity: 'primary' },
      { cx: 53, cy: 43, rx: 7, ry: 9, intensity: 'secondary' },
    ],
  },
  {
    id: 'ankle-mortise',
    label: 'Ankle · Mortise View',
    anatomy: 'Distal Tibia, Malleoli & Talus',
    projection: 'Mortise Radiograph',
    imageSrc: '/src/assets/images/xray_ankle_mortise_1798207253543.jpg',
    imageAlt: 'Orthopedic mortise X-ray radiograph of human ankle joint',
    clinicalFocus: 'Malleolar symmetry and talar dome cortical margin inspection',
    reliabilityNote: 'In-distribution anatomy confirmed · Symmetric joint space verified',
    distributionState: 'In-Distribution Verified',
    roiBox: {
      x: 31,
      y: 26,
      width: 14,
      height: 24,
      label: 'Lateral Malleolus ROI',
    },
    anatomicalMarkers: [
      { x: 53, y: 24, label: 'Distal Tibia' },
      { x: 37, y: 38, label: 'Lateral Malleolus' },
      { x: 52, y: 50, label: 'Talar Dome' },
    ],
    uncertaintyContours: [
      { cx: 38, cy: 38, rx: 6.5, ry: 11, intensity: 'primary' },
      { cx: 55, cy: 46, rx: 7, ry: 6, intensity: 'secondary' },
    ],
  },
];

export const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    step: '01',
    title: 'Radiograph Intake & Normalization',
    subtitle: 'Standardized Imaging Conditioning',
    description:
      'Incoming musculoskeletal X-ray studies undergo intensity standardization and resolution preservation without distorting delicate trabecular edges.',
    safeguard: 'Preserves subtle hairline cortical gradients during preprocessing.',
  },
  {
    step: '02',
    title: 'Out-of-Distribution & Anatomy Screening',
    subtitle: 'Domain Boundary Gate',
    description:
      'Before diagnostic analysis begins, the platform verifies skeletal region identity and checks latent feature alignment to detect unsupported views or artifacts.',
    safeguard: 'Flags non-orthopedic, corrupted, or shifted scans before scoring.',
  },
  {
    step: '03',
    title: 'Fracture Detection & Spatial Localisation',
    subtitle: 'Cortical Disruption Mapping',
    description:
      'Dual structural pathways evaluate fracture likelihood while projecting spatial localisation regions directly onto the radiograph.',
    safeguard: 'Pairs every detection signal with exact anatomical coordinates.',
  },
  {
    step: '04',
    title: 'Explainability & Visual Grounding',
    subtitle: 'Clinical Attribution Layer',
    description:
      'Attribution maps illuminate the bone margins and cortical fissures contributing to the hypothesis so human readers can rapidly audit model focus.',
    safeguard: 'Exposes spurious background attention before clinical interpretation.',
  },
  {
    step: '05',
    title: 'Confidence Calibration & Uncertainty Output',
    subtitle: 'Reliability-Aware Reporting',
    description:
      'Probabilities are calibrated and paired with epistemic and aleatoric uncertainty indicators, guiding when clinicians should apply heightened scrutiny.',
    safeguard: 'Replaces overconfident binary predictions with transparent reliability bounds.',
  },
];

export const RESEARCH_PILLARS = [
  {
    id: 'calibration',
    title: 'Calibrated Predictive Probabilities',
    domain: 'Reliability Engineering',
    summary:
      'Modern convolutional and transformer vision backbones frequently exhibit severe miscalibration under subtle clinical distribution shifts. FractureGuard AI investigates calibration layers that align model confidence with empirical correctness.',
    principles: [
      'Separating raw logit confidence from calibrated clinical likelihood',
      'Evaluating reliability diagrams across varying radiographic exposures',
      'Preventing high-confidence errors on ambiguous hairline fissures',
    ],
  },
  {
    id: 'uncertainty',
    title: 'Decomposed Uncertainty Quantification',
    domain: 'Probabilistic Deep Learning',
    summary:
      'Not all uncertainty is equal. Distinguishing irreducible image noise (aleatoric) from insufficient training coverage (epistemic) enables smarter human-in-the-loop escalation.',
    principles: [
      'Epistemic uncertainty signals unfamiliar anatomy or rare fracture morphology',
      'Aleatoric uncertainty captures motion blur, cast occlusion, or low contrast',
      'Supports selective prediction and clinician-deferred abstention policies',
    ],
  },
  {
    id: 'explainability',
    title: 'Faithful Radiographic Attribution',
    domain: 'Explainable Medical AI',
    summary:
      'Post-hoc heatmaps must accurately reflect cortical reasoning rather than highlighting radiographic markers, edge annotations, or soft-tissue borders.',
    principles: [
      'Validating spatial overlap between saliency focus and cortical bone contours',
      'Mitigating shortcut learning from hospital lateral markers or acquisition artifacts',
      'Designing human-readable overlays tailored for dark PACS reading environments',
    ],
  },
  {
    id: 'ood',
    title: 'Open-World Out-of-Distribution Screening',
    domain: 'Safety & Robustness',
    summary:
      'Clinical environments introduce implants, pediatric growth plates, foreign objects, and off-angle projections. Safe medical AI requires knowing when an input lies outside its competence envelope.',
    principles: [
      'Latent-space density and energy scoring for early domain-shift detection',
      'Explicit abstention states rather than forced binary classification',
      'Continuous robustness profiling across cross-device radiographic variations',
    ],
  },
];

/* =========================================================================
    DEMO ENVIRONMENT SYNTHETIC SEEDED DATA (Part 4, 5, 6 & 7 Specifications)
   ========================================================================= */

export const DEMO_PROFESSIONAL_STATS = {
  totalAnalyses: 24,
  completedAnalyses: 18,
  awaitingReview: 4,
  processingIssues: 2,
};

export const DEMO_PATIENT_RECORDS = [
  {
    refId: 'FG-DEMO-001',
    anatomy: 'Distal Radius & Wrist',
    projection: 'PA Radiograph',
    date: '2026-03-28 09:14 AM',
    qualityStatus: 'Optimal Exposure',
    status: 'COMPLETED',
    modelVersion: 'FG-Vision-v2.4',
    demonstrationResult: 'Suspected Fracture (Calibrated Conf: 0.94)',
    reviewStatus: 'VERIFIED_BY_DOCTOR',
    imageSrc: '/src/assets/images/hero_radiograph_wrist_1798207251449.jpg',
    disclaimer: 'SIMULATED DEMONSTRATION RESULT — NOT A CLINICAL DIAGNOSIS',
  },
  {
    refId: 'FG-DEMO-002',
    anatomy: 'Forearm (Tibia & Fibula)',
    projection: 'AP Radiograph',
    date: '2026-03-28 10:30 AM',
    qualityStatus: 'Optimal Exposure',
    status: 'COMPLETED',
    modelVersion: 'FG-Vision-v2.4',
    demonstrationResult: 'Cortical Discontinuity Localised (Conf: 0.89)',
    reviewStatus: 'AWAITING_REVIEW',
    imageSrc: '/src/assets/images/xray_tibia_orthopedic_1798207252855.jpg',
    disclaimer: 'SIMULATED DEMONSTRATION RESULT — NOT A CLINICAL DIAGNOSIS',
  },
  {
    refId: 'FG-DEMO-003',
    anatomy: 'Ankle Mortise Joint',
    projection: 'Mortise Radiograph',
    date: '2026-03-28 11:45 AM',
    qualityStatus: 'Slight Motion Blur',
    status: 'COMPLETED',
    modelVersion: 'FG-Vision-v2.4',
    demonstrationResult: 'No Fracture Detected Within Supported Scope',
    reviewStatus: 'VERIFIED_BY_DOCTOR',
    imageSrc: '/src/assets/images/xray_ankle_mortise_1798207253543.jpg',
    disclaimer: 'SIMULATED DEMONSTRATION RESULT — NOT A CLINICAL DIAGNOSIS',
  },
  {
    refId: 'FG-DEMO-004',
    anatomy: 'Glenohumeral Shoulder',
    projection: 'AP External Rotation',
    date: '2026-03-28 01:15 PM',
    qualityStatus: 'Overlapping Structure Artifact',
    status: 'FLAGGED',
    modelVersion: 'FG-Vision-v2.4',
    demonstrationResult: 'Uncertain Image Requiring Human Review (High Epistemic Variance)',
    reviewStatus: 'AWAITING_REVIEW',
    imageSrc: '/src/assets/images/xray_shoulder_clavicle_1798207252267.jpg',
    disclaimer: 'SIMULATED DEMONSTRATION RESULT — NOT A CLINICAL DIAGNOSIS',
  },
  {
    refId: 'FG-DEMO-005',
    anatomy: 'Non-Musculoskeletal Input',
    projection: 'Chest Radiograph',
    date: '2026-03-28 02:00 PM',
    qualityStatus: 'Domain Shift Detected',
    status: 'REJECTED_OOD',
    modelVersion: 'FG-OOD-Gate-v1.2',
    demonstrationResult: 'Unsupported Anatomical Region — Safety Gate Abstained',
    reviewStatus: 'SYSTEM_ABSTAINED',
    imageSrc: '/src/assets/images/research_radiology_lab_1798207254292.jpg',
    disclaimer: 'SIMULATED DEMONSTRATION RESULT — NOT A CLINICAL DIAGNOSIS',
  },
];

export const DEMO_RESEARCHER_DATASETS = [
  {
    name: 'FracAtlas',
    description: 'Open-access musculoskeletal fracture dataset with bounding box annotations.',
    samples: '4,083 images',
    anatomyFocus: 'Hands, Legs, Arms, Feet',
    license: 'CC BY 4.0',
    type: 'Published Clinical Research Corpus',
  },
  {
    name: 'GRAZPEDWRI-DX',
    description: 'Pediatric wrist trauma radiograph repository from Graz Medical University.',
    samples: '20,327 studies',
    anatomyFocus: 'Pediatric Wrist & Forearm',
    license: 'Open Access Research',
    type: 'Published Clinical Research Corpus',
  },
  {
    name: 'MURA (Musculoskeletal Radiographs)',
    description: 'Large-scale Stanford radiology dataset for abnormality detection.',
    samples: '40,561 images',
    anatomyFocus: 'Upper Extremities (Finger, Hand, Wrist, Elbow, Shoulder)',
    license: 'Stanford Research Agreement',
    type: 'Published Benchmark Corpus',
  },
];

export const DEMO_RESEARCHER_MODELS = [
  {
    name: 'DenseNet121 (Baseline)',
    architecture: 'Dense Convolutional Network',
    eceScore: '0.048 (Uncalibrated)',
    role: 'Primary Classification Backbone',
  },
  {
    name: 'ResNet50 (Feature Extractor)',
    architecture: 'Residual Neural Network',
    eceScore: '0.052',
    role: 'Comparative Classification Model',
  },
  {
    name: 'EfficientNet-B0',
    architecture: 'Scalable Compound Network',
    eceScore: '0.031',
    role: 'Lightweight Mobile Inference',
  },
  {
    name: 'YOLOv8-Fracture',
    architecture: 'Single-Stage Region Detector',
    eceScore: '0.912 mAP@0.5',
    role: 'Spatial ROI Localisation',
  },
  {
    name: 'U-Net Cortical Segmenter',
    architecture: 'Encoder-Decoder Segmentation',
    eceScore: '0.948 Dice',
    role: 'Trabecular Boundary Masking',
  },
];

export const DEMO_RESEARCHER_EXPERIMENTS = [
  {
    id: 'FG-EXP-001',
    task: 'Fracture Classification',
    model: 'DenseNet121',
    status: 'Completed (Demonstration)',
    disclaimer: 'ILLUSTRATIVE DEMO DATA — NOT PRODUCED BY A TRAINED MODEL',
    metrics: { accuracy: '89.4%', auc: '0.942', ece: '0.024' },
  },
  {
    id: 'FG-EXP-002',
    task: 'Fracture Detection & Localisation',
    model: 'YOLOv8-Fracture',
    status: 'Completed (Demonstration)',
    disclaimer: 'ILLUSTRATIVE DEMO DATA — NOT PRODUCED BY A TRAINED MODEL',
    metrics: { map50: '0.912', precision: '0.885', recall: '0.921' },
  },
  {
    id: 'FG-EXP-003',
    task: 'Cortical Segmentation',
    model: 'U-Net',
    status: 'Completed (Demonstration)',
    disclaimer: 'ILLUSTRATIVE DEMO DATA — NOT PRODUCED BY A TRAINED MODEL',
    metrics: { dice: '0.948', iou: '0.902', hausdorff: '2.4mm' },
  },
];

export const DEMO_ADMIN_DATA = {
  totalUsers: 12,
  activeUsers: 9,
  totalAnalyses: 24,
  registeredModels: 5,
  systemStatus: 'Operational (Simulated Sandbox)',
  auditLogs: [
    {
      timestamp: '2026-03-28 09:00:12',
      actor: 'Demo Medical Professional (doctor.demo@fractureguard.ai)',
      action: 'USER_LOGIN',
      details: 'Logged into Medical Professional Workspace via Demo Portal',
    },
    {
      timestamp: '2026-03-28 09:14:05',
      actor: 'Demo Medical Professional (doctor.demo@fractureguard.ai)',
      action: 'ANALYSIS_CREATED',
      details: 'Demo analysis record created for patient reference FG-DEMO-001',
    },
    {
      timestamp: '2026-03-28 10:45:22',
      actor: 'Demo Researcher (researcher.demo@fractureguard.ai)',
      action: 'EXPERIMENT_VIEWED',
      details: 'Demo researcher viewed experiment FG-EXP-002 (YOLO Detection)',
    },
    {
      timestamp: '2026-03-28 11:20:41',
      actor: 'Demo Administrator (admin.demo@fractureguard.ai)',
      action: 'MODEL_ACCESS',
      details: 'Demo model information accessed for DenseNet121 & OOD Safety Gate',
    },
  ],
};
