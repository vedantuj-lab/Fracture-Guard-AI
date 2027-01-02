# FractureGuard AI — Musculoskeletal Radiography Intelligence & Research Validation Platform

**GitHub Repository:** [https://github.com/vedantuj-lab/Fracture-Guard-AI](https://github.com/vedantuj-lab/Fracture-Guard-AI)  
**Team Name:** Tech Dynamites  
**Team Leader:** Vedant Dalvi  
**Team Member:** Prince Gupta  

---

## 🌟 Overview

FractureGuard AI is a medical-grade, uncertainty-aware clinical decision-support and research validation platform designed for musculoskeletal radiography. Built with a high-contrast radiology workstation for clinicians and a scientific research laboratory for AI researchers, FractureGuard AI integrates deep learning classification, spatial ROI detection, cortical segmentation, confidence calibration, and out-of-distribution (OOD) safety screening.

---

## 🏛️ 3-Tier Independent Layout Architecture

FractureGuard AI enforces strict route-based layout separation to eliminate branding clutter and duplicate navigation:

1. **Public Marketing Website (`PUBLIC`):**  
   - **Routes:** `/`, `/technology`, `/research`, `/how-it-works`, `/about`, `/contact`, `/privacy`, `/medical-disclaimer`  
   - **Layout:** Public `<Navbar />`, marketing content, and public `<Footer />`.
2. **Authentication System (`AUTH`):**  
   - **Routes:** `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`  
   - **Layout:** **NO public navbar**, **NO marketing links**, **NO public footer**. Renders a clean container with **exactly ONE** brand header.
3. **Authenticated Workspaces (`APP`):**  
   - **Routes:** `/professional/*`, `/researcher/*`, `/admin/*`  
   - **Layout:** Dedicated application sidebars, topbars, user profile controls, and sign-out actions.

---

## 🔐 Dual Workspace Gateway & Reusable Demo Credentials Modal

- **Gateway Screen (`/login`):**
  - **Heading:** *"Choose Your Workspace"*
  - **Supporting Description:** *"Access the tools designed for your professional role."*
  - **Card 1 (Medical Professional):** **Arctic Clinical Workstation** (`hero_radiograph_wrist_1798207251449.jpg`)
  - **Card 2 (Researcher):** **Quantum Violet AI Laboratory** (`researcher_radiology_lab_1798207254292.jpg`)
- **Shared Demo Credentials Explorer Modal ([DemoCredentialsModal.tsx](file:///C:/Users/Vedant/Downloads/fractureguard-ai/src/components/auth/DemoCredentialsModal.tsx)):**
  - Available on all login screens.
  - One-click credential population, password reveal toggle, clipboard copying, and green status notification banners.

### Demo Account Credentials

| Role | Email | Password | Role Workspace |
| :--- | :--- | :--- | :--- |
| **Medical Professional** | `doctor.demo@fractureguard.ai` | `FGDoctor@2026` | `/professional/dashboard` |
| **Researcher** | `researcher.demo@fractureguard.ai` | `FGResearch@2026` | `/researcher/dashboard` |
| **Administrator** | `admin.demo@fractureguard.ai` | `FGAdmin@2026` | `/admin/dashboard` |

---

## 🩺 Medical Professional Radiology Workstation

Every module in the Medical Professional workspace renders its exact specified 5-color palette:

| Module Name | Palette System | Color Hex Tokens | Key Capabilities |
| :--- | :--- | :--- | :--- |
| **Overview** | `ORCHID GARDEN` | `#302039`, `#DC827B`, `#8CA99A`, `#F2E5CA`, `#B8A8D8` | Clinical command center, non-identical summary cards, recent study feed. |
| **New Analysis** | `EMBER STUDIO` | `#25252A`, `#D96C42`, `#C5D65A`, `#A99BBE`, `#F3EBDD` | Grayscale radiograph intake, file validation, Laplacian edge extraction. |
| **Analysis History** | `BOTANICAL ARCHIVE` | `#303B2E`, `#82966A`, `#E7AE7A`, `#D5E5CE`, `#B96C55` | Searchable study archive, anatomical filters, date sorting, thumbnail preview. |
| **Reports** | `BURGUNDY EDITORIAL` | `#542B3B`, `#F0E5D2`, `#9AAA8A`, `#B69A58`, `#B58A9B` | Radiology decision-support report preview, 5-part PDF export, clinician notes. |
| **Profile** | `COPPER ATELIER` | `#343D49`, `#C27A55`, `#D6B75C`, `#83A28D`, `#E2B6B1` | Account identity, institutional credentials, email verification status. |

---

## 🔬 Scientific Researcher Laboratory

| Module Name | Palette System | Key Capabilities |
| :--- | :--- | :--- |
| **Research Overview** | `AUBERGINE ORCHID` (`#24172F`) | 8 KPI summary cards, interactive SVG ROC curve, confusion matrix, reliability diagram, dataset summary. |
| **Dataset Intelligence** | `EMERALD COHORT` (`#35452B`) | FracAtlas (4,083 local), GRAZPEDWRI-DX (20,327 published), MURA (40,561 published), dataset import workflow. |
| **Annotation Studio** | `INDIGO ANNOTATION` (`#180e30`) | Interactive 2-column workspace, ROI bounding box overlays, reviewer actions (**Mark Verified**, **Flag Ambiguous**). |
| **Model Intelligence** | `MIDNIGHT NAVY` (`#0B1724`) | Architecture registry (DenseNet121, YOLOv8, U-Net), inspection modal, pipeline flow, experiment dispatch (`POST 200 OK`). |
| **Failure & Reliability** | `ROSE ERROR` (`#17231F`) | 8 error case studies (`CASE-001`..`008`), category filters, IoU spatial assessment, reliability lexicon, investigation log. |
| **Research Reports** | `BURGUNDY LAB` (`#582C3D`) | SQLite-backed reports (`REP-001`..`003`) linked to experiment IDs, JSON and PDF export options. |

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
3. **MURA** ([Stanford ML Group](https://stanfordmlgroup.github.io/projects/mura/))
   - **Published Images:** 40,561 upper-extremity radiographs (14,863 studies, 12,173 patients).
   - **Anatomical Coverage:** Upper Extremity (Wrist, Elbow, Shoulder, Hand, Finger).

---

## 🛠️ Technology Stack & Build Verification

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React Icons.
- **Backend:** Python 3.11, FastAPI, Uvicorn, Pydantic, PyJWT.
- **Database:** SQLite 3 (`backend/fractureguard.db`) with PBKDF2 password hashing.
- **TypeScript Verification (`npx tsc --noEmit`):** **0 ERRORS (100% Clean)**
- **Production Build (`npx vite build`):** **Built cleanly in 1.50s (0 errors)**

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

### 5. Start Vite Frontend Server
In a separate terminal:
```bash
npm run dev
```

Open **[http://localhost:5173/](http://localhost:5173/)** in your browser!

---

## 📄 License & Disclaimer

FractureGuard AI is a research and clinical decision-support prototype developed by Team Tech Dynamites (Vedant Dalvi & Prince Gupta). Model outputs and predictions are intended for clinical decision support and research evaluation, not as a standalone automated medical diagnosis.
