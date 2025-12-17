import { DetectedObject } from './gemini';

const MARKER_COLORS = [
  '#F472B6', // pink
  '#38BDF8', // sky
  '#A3E635', // lime
  '#FB923C', // orange
  '#C084FC', // purple
];

export function getMarkerColor(index: number): string {
  return MARKER_COLORS[index % MARKER_COLORS.length];
}

export function drawAnnotations(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  objects: DetectedObject[],
  showMarkers: boolean = true
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Set canvas size to match image
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;

  // Draw the image
  ctx.drawImage(image, 0, 0);

  if (!showMarkers) return;

  // Draw annotations
  objects.forEach((obj, index) => {
    const color = getMarkerColor(index);
    const { x, y, width, height } = obj.bbox;

    // Convert percentage to pixels
    const pixelX = (x / 100) * canvas.width;
    const pixelY = (y / 100) * canvas.height;
    const pixelWidth = (width / 100) * canvas.width;
    const pixelHeight = (height / 100) * canvas.height;

    // Draw semi-transparent box background
    ctx.fillStyle = `${color}1A`; // 10% opacity
    ctx.fillRect(pixelX, pixelY, pixelWidth, pixelHeight);

    // Draw box border
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.strokeRect(pixelX, pixelY, pixelWidth, pixelHeight);

    // Draw label background
    const labelText = obj.id.toString();
    ctx.font = 'bold 11px Inter';
    const textMetrics = ctx.measureText(labelText);
    const labelWidth = Math.max(textMetrics.width + 12, 24);
    const labelHeight = 18;
    const labelX = pixelX - 2;
    const labelY = pixelY - labelHeight - 2;

    ctx.fillStyle = color;
    ctx.fillRect(labelX, labelY, labelWidth, labelHeight);

    // Draw label text
    ctx.fillStyle = '#0A0A0B';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(labelText, labelX + labelWidth / 2, labelY + labelHeight / 2);
  });
}

export function highlightObject(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  objects: DetectedObject[],
  highlightId: number
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Redraw everything
  drawAnnotations(canvas, image, objects, true);

  // Find and highlight the specific object
  const obj = objects.find((o) => o.id === highlightId);
  if (!obj) return;

  const index = objects.indexOf(obj);
  const color = getMarkerColor(index);
  const { x, y, width, height } = obj.bbox;

  const pixelX = (x / 100) * canvas.width;
  const pixelY = (y / 100) * canvas.height;
  const pixelWidth = (width / 100) * canvas.width;
  const pixelHeight = (height / 100) * canvas.height;

  // Draw glow effect
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.strokeRect(pixelX - 2, pixelY - 2, pixelWidth + 4, pixelHeight + 4);
  ctx.shadowBlur = 0;
}

export function cropObject(
  image: HTMLImageElement,
  bbox: { x: number; y: number; width: number; height: number }
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const pixelX = (bbox.x / 100) * image.naturalWidth;
  const pixelY = (bbox.y / 100) * image.naturalHeight;
  const pixelWidth = (bbox.width / 100) * image.naturalWidth;
  const pixelHeight = (bbox.height / 100) * image.naturalHeight;

  canvas.width = pixelWidth;
  canvas.height = pixelHeight;

  ctx.drawImage(
    image,
    pixelX,
    pixelY,
    pixelWidth,
    pixelHeight,
    0,
    0,
    pixelWidth,
    pixelHeight
  );

  return canvas;
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('Failed to convert canvas to blob'));
      }
    }, 'image/png');
  });
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename: string) {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }, 'image/png');
}
