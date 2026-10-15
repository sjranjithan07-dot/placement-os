export interface ReportExportOptions {
  elementId?: string;
  filename?: string;
  title?: string;
  candidateName?: string;
  targetRole?: string;
  targetCompany?: string;
  collegeName?: string;
  score?: number;
}

/**
 * Exports the interview evaluation scorecard to a high-quality PDF document.
 * Uses html2canvas + jsPDF loaded dynamically on demand to minimize initial bundle size.
 */
export async function exportInterviewReportToPDF(options: ReportExportOptions = {}): Promise<boolean> {
  const {
    elementId = 'interview-result-container',
    filename = 'AI_Interview_Evaluation_Report.pdf',
    title = 'AI Interview Preparation System — Diagnostic Evaluation Report',
    candidateName = 'Alex Rivera',
    targetRole = 'Software Engineer',
    targetCompany = 'Google',
    collegeName = 'Easwari Engineering College, Chennai',
    score = 78,
  } = options;

  const targetElement = document.getElementById(elementId) || document.querySelector('.interview-result-root');

  if (!targetElement) {
    // If element is not found, fallback to browser native print
    window.print();
    return true;
  }

  try {
    // Dynamically load heavy PDF generation dependencies on demand
    const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
      import('jspdf'),
      import('html2canvas'),
    ]);

    // Create an overlay indicator
    const toast = document.createElement('div');
    toast.id = 'pdf-generating-toast';
    toast.innerHTML = `
      <div style="position:fixed;bottom:24px;right:24px;z-index:9999;background:#181824;color:#fff;padding:12px 20px;border-radius:12px;border:1px solid #4F46E5;box-shadow:0 10px 25px rgba(0,0,0,0.5);display:flex;align-items:center;gap:10px;font-family:sans-serif;font-size:13px;">
        <svg style="animation:spin 1s linear infinite;width:18px;height:18px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle>
          <path d="M12 2a10 10 0 0 1 10 10" stroke="#6366F1"></path>
        </svg>
        <span>Generating Official PDF Evaluation Report for ${collegeName}…</span>
      </div>
      <style>@keyframes spin { 100% { transform: rotate(360deg); } }</style>
    `;
    document.body.appendChild(toast);

    // Capture the target DOM element with high resolution
    const canvas = await html2canvas(targetElement as HTMLElement, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#0A0A0F',
      windowWidth: 1280,
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = pageWidth - 20; // 10mm margins
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 10;

    // Page 1
    pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
    heightLeft -= pageHeight - 20;

    // Subsequent pages if long document
    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
      heightLeft -= pageHeight - 20;
    }

    pdf.save(filename);

    const toastElem = document.getElementById('pdf-generating-toast');
    if (toastElem) toastElem.remove();
    return true;
  } catch (error) {
    console.error('HTML2Canvas/jsPDF export failed, falling back to print dialog:', error);
    const toastElem = document.getElementById('pdf-generating-toast');
    if (toastElem) toastElem.remove();
    window.print();
    return false;
  }
}
