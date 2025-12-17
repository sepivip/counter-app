import { AnalysisResult } from './gemini';

export function exportAsJSON(result: AnalysisResult, filename: string = 'analysis.json') {
  const json = JSON.stringify(result, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportAsCSV(result: AnalysisResult, filename: string = 'analysis.csv') {
  const headers = ['ID', 'Confidence', 'Size', 'Position', 'X', 'Y', 'Width', 'Height', 'Notes'];
  const rows = result.objects.map((obj) => [
    obj.id,
    obj.confidence,
    obj.size,
    obj.position,
    obj.bbox.x.toFixed(2),
    obj.bbox.y.toFixed(2),
    obj.bbox.width.toFixed(2),
    obj.bbox.height.toFixed(2),
    obj.notes || '',
  ]);

  const csv = [
    headers.join(','),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportAsPDF(
  result: AnalysisResult,
  annotatedImageDataUrl: string,
  filename: string = 'analysis.pdf'
) {
  // For a simple PDF, we'll create an HTML page and use the browser's print-to-PDF
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Counter Analysis Report</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          max-width: 800px;
          margin: 40px auto;
          padding: 20px;
        }
        h1 { color: #333; margin-bottom: 10px; }
        h2 { color: #666; margin-top: 30px; border-bottom: 2px solid #6366F1; padding-bottom: 10px; }
        .summary { background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .stat { display: inline-block; margin-right: 30px; }
        .stat-label { font-size: 12px; color: #666; text-transform: uppercase; }
        .stat-value { font-size: 24px; font-weight: bold; color: #6366F1; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background: #f5f5f5; font-weight: bold; }
        img { max-width: 100%; height: auto; margin: 20px 0; border: 1px solid #ddd; }
      </style>
    </head>
    <body>
      <h1>Counter Analysis Report</h1>
      <p><strong>Query:</strong> ${result.query}</p>
      <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>

      <div class="summary">
        <div class="stat">
          <div class="stat-label">Total Count</div>
          <div class="stat-value">${result.total}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Confidence</div>
          <div class="stat-value">${result.confidence}%</div>
        </div>
      </div>

      <h2>Analysis Summary</h2>
      <p>${result.analysis.summary}</p>
      <p><strong>Distribution:</strong> ${result.distribution}</p>
      <p><strong>Clusters:</strong> ${result.analysis.clusters}</p>

      <h2>Annotated Image</h2>
      <img src="${annotatedImageDataUrl}" alt="Annotated image" />

      <h2>Detailed Results</h2>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Confidence</th>
            <th>Size</th>
            <th>Position</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          ${result.objects
            .map(
              (obj) => `
            <tr>
              <td>${obj.id}</td>
              <td>${obj.confidence}%</td>
              <td>${obj.size}</td>
              <td>${obj.position}</td>
              <td>${obj.notes || '-'}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>

      <h2>Recommendations</h2>
      <p>${result.analysis.recommendations}</p>
    </body>
    </html>
  `;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const printWindow = window.open(url, '_blank');

  if (printWindow) {
    printWindow.onload = () => {
      printWindow.print();
      URL.revokeObjectURL(url);
    };
  }
}

export function copyCountToClipboard(count: number): Promise<void> {
  return navigator.clipboard.writeText(count.toString());
}

export function shareResults(result: AnalysisResult): Promise<void> {
  const text = `I counted ${result.total} ${result.query} with ${result.confidence}% confidence using Counter!`;

  if (navigator.share) {
    return navigator.share({
      title: 'Counter Results',
      text: text,
    });
  } else {
    // Fallback to clipboard
    return navigator.clipboard.writeText(text);
  }
}
