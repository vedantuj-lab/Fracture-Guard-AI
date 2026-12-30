# FractureGuard AI — Musculoskeletal Radiography Intelligence & Research Validation Platform

FractureGuard AI is a medical-grade, uncertainty-aware clinical decision-support and research validation platform designed for musculoskeletal radiography. Built with a high-contrast radiology workstation for clinicians and a scientific research laboratory for AI researchers, FractureGuard AI integrates deep learning classification, spatial ROI detection, cortical segmentation, confidence calibration, and out-of-distribution (OOD) safety screening.

---

## 🌟 Key Features

### 🩺 1. Medical Professional Radiology Workstation
- **Guided Intake & Upload Workflow:** DICOM/PNG/JPEG radiograph upload with resolution preservation, file format validation (up to 25 MB), and anatomical hint auto-detection.
- **Interactive Radiology Viewport:** Viewport controls (Zoom, Pan, Rotate, Fit to Screen, Reset, Fullscreen) with dark near-black canvas (`#101316`) for optimal radiograph contrast.
- **Multi-Layer Diagnostic Overlays:**
  - **Original Radiograph:** Unaltered high-resolution study.
  - **Ground-Truth Annotations:** Reference expert radiologist bounding boxes.
  - **AI Predictions:** Bounding Box ROI proposals & cortical discontinuity markers.
  - **Segmentation Overlay:** Pixel-level bone boundary contour masks.
  - **Explainability (Grad-CAM):** Saliency visual attribution heatmaps highlighting model attention.
- **Uncertainty & Safety Gate:** Epistemic & aleatoric variance metrics, out-of-distribution detection, and model agreement scoring.
- **Printable Clinical Reports:** 5-part structured clinical report with PDF exporter, complete study provenance, and clinical decision-support disclaimers.

### 🔬 2. Researcher & Validation Laboratory
- **Dataset Intelligence Dashboard:** Indexed published metadata for **FracAtlas** (4,083 images), **GRAZPEDWRI-DX** (20,327 pediatric wrist studies), and **MURA** (40,561 upper-extremity studies). Clearly distinguishes `PUBLISHED METADATA` from `LOCALLY AVAILABLE DATA`.
- **Annotation Review Studio:** Interactive 2-column workspace for reviewing expert annotations, bounding boxes, and segmentation masks across 8 sample study records with reviewer verification actions.
- **Model Intelligence & Laboratory:** Model registry supporting candidate architectures (**DenseNet121**, **ResNet50**, **EfficientNet-B0**, **YOLOv8**, **U-Net**), status tracking (`ACTIVE_PRODUCTION`, `REGISTERED`, `Weights Uploaded`), inspection modals, and experiment dispatch forms.
- **Failure & Reliability Analysis:** Failure Case Explorer covering False Positives, False Negatives, Incorrect Localisations, Motion Artifacts, and OOD shifts with ECE calibration curves and coverage-risk trade-off charts.
- **Scientific Research Reports:** Category-based reproducible documentation (Dataset, Model, Experiment, Evaluation, Reproducibility) with PDF and JSON export capability.

### 🔒 3. System Governance & Role-Based Access Control (RBAC)
- **Role Isolation:** Enforced role permissions separating Medical Professional, Researcher, and Administrator consoles.
- **FastAPI + SQLite Integration:** JWT authentication, PBKDF2-HMAC-SHA256 password hashing, and persistent SQLite database database (`fractureguard.db`).

---

## 🎨 Role-Scoped Design System

FractureGuard AI utilizes a role-specific color system for intuitive user experiences:

| Role / Feature | Theme Palette | Design Focus |
| :--- | :--- | :--- |
| **Public Landing Hero** | Warm Ivory (`#FFF8F0`), Deep Charcoal (`#150A05`), Burnt Orange (`#C96D35`), Soft Gold (`#E9A23B`) | MotionSites 1:1 DNA Helix Hero with video background loop & word reveals. |
| **Medical Professional** | Graphite (`#20252B`), Radiology White (`#F1F3F5`), Clinical Amber (`#E9A23B`), Burgundy (`#8F3548`), Green (`#269B78`) | Radiology Workstation atmosphere with graphite cards & amber highlights. |
| **X-Ray Workspace** | Near-Black (`#101316`), X-Ray Grey (`#AAB2BA`), Amber (`#F0A43A`), Red (`#E05B61`), Green (`#35A77A`) | High-contrast radiology canvas for optimal radiograph inspection. |
| **Researcher Console** | Deep Indigo (`#222A48`), Research Purple (`#8065C8`), Teal (`#35AFA3`), Lavender (`#E8E1F6`), Soft White (`#F7F5FA`) | Scientific research laboratory atmosphere with purple & teal data panels. |
| **Administrator Console** | Dark Slate (`#202C35`), Emerald (`#43A78A`), Muted Gold (`#D4AB68`), Cool Grey (`#B9C5CC`) | System governance console with emerald health metrics & gold role badges. |
| **Printable Clinical Reports** | Paper White (`#FAFAF7`), Graphite (`#272A2E`), Burgundy (`#7E343F`), Muted Green (`#54816C`) | Professional medical document template for screen preview & PDF export. |

---

## 🔑 Demo Access Credentials

The login portal includes 1-click **Demo Access** buttons or manual entry:

| Role | Email | Password | Role Workspace |
| :--- | :--- | :--- | :--- |
| **Medical Professional** | `doctor.demo@fractureguard.ai` | `FGDoctor@2026` | `/professional/dashboard` |
| **Researcher** | `researcher.demo@fractureguard.ai` | `FGResearch@2026` | `/researcher/dashboard` |
| **Administrator** | `admin.demo@fractureguard.ai` | `FGAdmin@2026` | `/admin/dashboard` |

---

## 📊 Published Research Datasets

1. **FracAtlas** ([Nature Scientific Data 2023](https://www.nature.com/articles/s41597-023-02432-4))
   - **Published Images:** 4,083 images (717 fracture-positive, 922 instances).
   - **Anatomical Coverage:** Hand, Leg, Hip, Shoulder, Foot.
   - **Annotations:** Bounding box ROI coordinates & mask segmentations.
   - **License:** CC BY 4.0 Open Access.
2. **GRAZPEDWRI-DX** ([Nature Scientific Data 2022](https://www.nature.com/articles/s41597-022-01328-z))
   - **Published Images:** 20,327 pediatric wrist radiograph studies (10,643 studies, 6,091 patients).
   - **Anatomical Coverage:** Paediatric Wrist, Distal Radius, Ulna.
   - **Annotations:** Bounding box ROI proposals.
3. **MURA** ([Stanford ML Group](https://stanfordmlgroup.github.io/projects/mura/))
   - **Published Images:** 40,561 upper-extremity radiographs (14,863 studies, 12,173 patients).
   - **Anatomical Coverage:** Upper Extremity (Wrist, Elbow, Shoulder, Hand, Finger).
   - **Annotations:** Normal vs. Abnormal Abnormality Consensus Labels.

---

## 🛠️ Technology Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React Icons.
- **Backend:** Python 3.11, FastAPI, Uvicorn, Pydantic, PyJWT.
- **Database:** SQLite 3 (`backend/fractureguard.db`) with PBKDF2 password hashing.
- **Build Verification:** `npx tsc --noEmit` (**0 Errors**), `npx vite build` (**0 Errors**).

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js v18+ & npm
- Python 3.11+

### 2. Install Dependencies
```bash
# Install frontend Node modules
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root project directory:
```env
VITE_API_BASE_URL="http://localhost:8000"
VITE_ENABLE_REGISTRATION="true"
```

### 4. Start FastAPI Backend Server
```bash
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000
```
> The backend server will initialize SQLite database `backend/fractureguard.db` and automatically seed demo user accounts and clinical study records.

### 5. Start Vite Frontend Server
In a separate terminal:
```bash
npm run dev
```

Open **[http://localhost:5173/](http://localhost:5173/)** in your browser!

---

## 📄 License & Disclaimer

FractureGuard AI is a research and clinical decision-support prototype. Model outputs and predictions are intended for clinical decision support and research evaluation, not as a standalone automated medical diagnosis.
