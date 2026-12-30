import { jsPDF } from 'jspdf';
import {
  AnalysisRecord,
  CLINICAL_REPORT_DISCLAIMER,
  PROCESSING_STATUS_LABELS,
  RESULT_STATE_LABELS,
} from '../types/analysis';

function formatProbability(value: number | null | undefined): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return 'Not available';
  }
  const pct = value <= 1 ? value * 100 : value;
  return `${pct.toFixed(1)}%`;
}

function formatDateTime(ts: string): string {
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return ts || 'Not available';
  return date.toLocaleString();
}

function tryLoadImageDataUrl(url: string): Promise<string | null> {
  return new Promise((resolve) => {
    if (!url) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 400;
        canvas.height = img.naturalHeight || 400;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export async function exportAnalysisReportPdf(
  analysis: AnalysisRecord,
  clinicianName?: string
): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 18) {
      doc.addPage();
      y = 18;
    }
  };

  // Top Header Band (Midnight Navy #071421)
  doc.setFillColor(7, 20, 33);
  doc.rect(0, 0, pageWidth, 28, 'F');

  doc.setTextColor(0, 200, 232);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('FRACTUREGUARD AI  ·  CLINICAL ANALYSIS REPORT', margin, 10);

  doc.setTextColor(244, 247, 250);
  doc.setFontSize(14);
  doc.text('Structured Radiograph Analysis Report', margin, 18);

  doc.setTextColor(155, 170, 183);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const generatedLabel = `Exported: ${new Date().toLocaleString()}`;
  doc.text(generatedLabel, pageWidth - margin, 18, { align: 'right' });

  y = 35;

  // Result State Banner
  const stateLabel = analysis.resultState
    ? RESULT_STATE_LABELS[analysis.resultState]
    : 'Pending Analysis Outcome';
  doc.setFillColor(244, 247, 250);
  doc.setDrawColor(16, 35, 52);
  doc.roundedRect(margin, y, contentWidth, 13, 1.5, 1.5, 'FD');

  doc.setTextColor(7, 20, 33);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('RESULT STATE', margin + 4, y + 5);
  doc.setFontSize(10.5);
  doc.text(stateLabel, margin + 4, y + 10);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Processing Status: ${PROCESSING_STATUS_LABELS[analysis.processingStatus]}`,
    pageWidth - margin - 4,
    y + 8.5,
    { align: 'right' }
  );

  y += 19;

  // Section Helper
  const drawSectionHeader = (title: string) => {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(7, 20, 33);
    doc.text(title, margin, y);
    y += 2;
    doc.setDrawColor(203, 213, 225);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5;
  };

  const drawKeyValueGrid = (
    rows: Array<{ label: string; value: string }>
  ) => {
    const colWidth = (contentWidth - 6) / 2;
    for (let i = 0; i < rows.length; i += 2) {
      const left = rows[i];
      const right = rows[i + 1];
      const leftLines = doc.splitTextToSize(left.value, colWidth - 2);
      const rightLines = right
        ? doc.splitTextToSize(right.value, colWidth - 2)
        : [];
      const rowHeight = Math.max(leftLines.length, rightLines.length, 1) * 4.2 + 6;
      ensureSpace(rowHeight);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(left.label, margin, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text(leftLines, margin, y + 4);

      if (right) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(100, 116, 139);
        doc.text(right.label, margin + colWidth + 6, y);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(15, 23, 42);
        doc.text(rightLines, margin + colWidth + 6, y + 4);
      }

      y += rowHeight;
    }
    y += 2;
  };

  const drawTextBlock = (label: string, text: string) => {
    const lines = doc.splitTextToSize(text, contentWidth - 8);
    const boxHeight = lines.length * 4.3 + 9;
    ensureSpace(boxHeight + 3);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentWidth, boxHeight, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(15, 23, 42);
    doc.text(label, margin + 4, y + 5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(lines, margin + 4, y + 9.5);
    y += boxHeight + 4;
  };

  // 1. Study & Model Identification
  drawSectionHeader('1. Study Identification & Model Provenance');
  drawKeyValueGrid([
    { label: 'Analysis ID', value: analysis.id || 'Not available' },
    { label: 'Date and Time', value: formatDateTime(analysis.createdAt) },
    {
      label: 'Anatomical Region',
      value: analysis.anatomicalRegion || 'Not available',
    },
    { label: 'Image Quality', value: analysis.imageQuality || 'Not available' },
    { label: 'Model Name', value: analysis.modelName || 'Not available' },
    { label: 'Model Version', value: analysis.modelVersion || 'Not available' },
    {
      label: 'Processing Status',
      value: PROCESSING_STATUS_LABELS[analysis.processingStatus],
    },
    {
      label: 'Reviewing Clinician',
      value: clinicianName || 'Authenticated Medical Professional',
    },
  ]);

  // 2. Classification, Calibration & Reliability
  drawSectionHeader('2. Classification, Probability & Reliability');
  const reliabilityRows: Array<{ label: string; value: string }> = [
    {
      label: 'Classification Result',
      value: analysis.classificationResult || 'Not available',
    },
    {
      label: 'Predicted Probability',
      value: formatProbability(analysis.predictedProbability),
    },
  ];
  if (
    typeof analysis.calibratedProbability === 'number' &&
    Number.isFinite(analysis.calibratedProbability)
  ) {
    reliabilityRows.push({
      label: 'Calibrated Probability',
      value: formatProbability(analysis.calibratedProbability),
    });
  }
  reliabilityRows.push(
    {
      label: 'Uncertainty',
      value: analysis.uncertaintySummary || 'Not available',
    },
    {
      label: 'OOD Status',
      value: analysis.oodStatus || 'Not available',
    }
  );
  drawKeyValueGrid(reliabilityRows);

  // 3. Conditional Spatial & Visualisation Outputs
  const hasDetection = Boolean(
    analysis.outputs?.detectionAvailable ||
      (analysis.detectedFractureRegions &&
        analysis.detectedFractureRegions.length > 0) ||
      analysis.detectionSummary
  );
  const hasSegmentation = Boolean(
    analysis.outputs?.segmentationAvailable || analysis.segmentationSummary
  );
  const hasGradCam = Boolean(
    analysis.outputs?.gradCamAvailable || analysis.gradCamSummary
  );

  if (hasDetection || hasSegmentation || hasGradCam) {
    drawSectionHeader('3. Spatial Localisation & Visualisation Outputs');

    if (hasDetection) {
      const boxLines = (analysis.outputs?.detectionBoxes ?? []).map(
        (b) =>
          `${b.label}${b.regionName ? ` (${b.regionName})` : ''} [x:${b.x.toFixed(1)}%, y:${b.y.toFixed(1)}%, w:${b.width.toFixed(1)}%, h:${b.height.toFixed(1)}%]`
      );
      const regionText =
        analysis.detectedFractureRegions &&
        analysis.detectedFractureRegions.length > 0
          ? `Detected Regions: ${analysis.detectedFractureRegions.join(', ')}. `
          : '';
      const summaryText =
        analysis.detectionSummary ||
        (boxLines.length > 0
          ? `${regionText}Bounding boxes (${boxLines.length}): ${boxLines.join('; ')}`
          : `${regionText}Detection output flagged as available by inference pipeline.`);
      drawTextBlock('Detection Results (Bounding-Box Localisation)', summaryText);
    }

    if (hasSegmentation) {
      const segText =
        analysis.segmentationSummary ||
        `Segmentation mask available${
          analysis.outputs?.segmentation?.contours?.length
            ? ` (${analysis.outputs.segmentation.contours.length} contour region(s))`
            : ''
        }. Represents pixel-level fracture boundary delineation.`;
      drawTextBlock('Segmentation Mask Output', segText);
    }

    if (hasGradCam) {
      const gradCamText =
        analysis.gradCamSummary ||
        analysis.outputs?.gradCam?.attributionNote ||
        'Grad-CAM saliency heatmap generated. Visualises model gradient attention only and must not be interpreted as a precise fracture segmentation mask.';
      drawTextBlock('Grad-CAM Attribution Heatmap', gradCamText);
    }
  }

  // Optional Radiograph Image Preview if CORS allows
  const sourceImage =
    analysis.outputs?.originalImageUrl || analysis.imageUrl || '';
  if (sourceImage) {
    const imgData = await tryLoadImageDataUrl(sourceImage);
    if (imgData) {
      ensureSpace(58);
      drawSectionHeader('Submitted Radiograph Thumbnail');
      doc.addImage(imgData, 'JPEG', margin, y, 42, 42);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text(`Source File: ${analysis.fileName}`, margin + 47, y + 6);
      doc.text(
        `Anatomical Region: ${analysis.anatomicalRegion}`,
        margin + 47,
        y + 12
      );
      y += 48;
    }
  }

  // 4. Findings, Limitations & Human-Review Recommendation
  drawSectionHeader('4. Findings, Limitations & Clinical Review Guidance');
  if (analysis.findingsSummary) {
    drawTextBlock('Findings Summary', analysis.findingsSummary);
  }
  drawTextBlock(
    'Limitations',
    analysis.limitations ||
      'Model outputs are constrained to supported anatomical extremity scopes and training cohort distributions. Subtle non-displaced or out-of-distribution fractures may require multi-view radiographic correlation or CT.'
  );
  drawTextBlock(
    'Human-Review Recommendation',
    analysis.humanReviewRecommendation ||
      'Independent clinical interpretation by a qualified radiologist or attending physician is required prior to clinical decision-making.'
  );
  if (analysis.clinicianNote) {
    drawTextBlock('Clinician Verification Note', analysis.clinicianNote);
  }

  // Mandatory Clinical Disclaimer Box
  const disclaimerLines = doc.splitTextToSize(
    CLINICAL_REPORT_DISCLAIMER,
    contentWidth - 8
  );
  const disclaimerHeight = disclaimerLines.length * 4.2 + 10;
  ensureSpace(disclaimerHeight + 6);

  doc.setFillColor(254, 242, 242);
  doc.setDrawColor(220, 38, 38);
  doc.roundedRect(margin, y, contentWidth, disclaimerHeight, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(185, 28, 28);
  doc.text('IMPORTANT CLINICAL DISCLAIMER', margin + 4, y + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(69, 10, 10);
  doc.text(disclaimerLines, margin + 4, y + 9.5);

  const safeId = (analysis.id || 'study').replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`FractureGuard-Report-${safeId}.pdf`);
}
