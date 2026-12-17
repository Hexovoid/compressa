import type { OutputFormat } from '../types/image';

export interface CompressionOptions {
  quality: number; // 0.1 to 1.0
  format: OutputFormat | 'original';
  targetWidth?: number;
  targetHeight?: number;
}

export interface CompressionResult {
  blob: Blob;
  width: number;
  height: number;
  outputFormat: OutputFormat;
}

export function resolveOutputFormat(
  originalType: string,
  requested: OutputFormat | 'original'
): OutputFormat {
  if (requested !== 'original') {
    return requested;
  }
  const normalized = originalType.toLowerCase();
  if (normalized === 'image/png') return 'image/png';
  if (normalized === 'image/webp') return 'image/webp';
  return 'image/jpeg';
}

export function getExtensionForFormat(format: OutputFormat): string {
  switch (format) {
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    case 'image/jpeg':
    default:
      return 'jpg';
  }
}

export function buildOutputFilename(originalName: string, format: OutputFormat): string {
  const dotIndex = originalName.lastIndexOf('.');
  const baseName = dotIndex > 0 ? originalName.slice(0, dotIndex) : originalName;
  const ext = getExtensionForFormat(format);
  return `${baseName}-compressa.${ext}`;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Unable to decode "${file.name}". File may be corrupted.`));
    };
    img.src = url;
  });
}

function quantizeCanvasForPng(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  quality: number
): void {
  if (quality >= 0.95) return;

  const levels = Math.max(8, Math.min(128, Math.round(Math.pow(quality, 1.35) * 128)));
  const step = 255 / (levels - 1);

  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    data[i] = Math.round(Math.round(data[i] / step) * step);
    data[i + 1] = Math.round(Math.round(data[i + 1] / step) * step);
    data[i + 2] = Math.round(Math.round(data[i + 2] / step) * step);
  }

  ctx.putImageData(imageData, 0, 0);
}

function canvasToBlobAsync(
  canvas: HTMLCanvasElement,
  mimeType: OutputFormat,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Browser failed to encode compressed image.'));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

export async function compressImageFile(
  file: File,
  options: CompressionOptions
): Promise<CompressionResult> {
  const img = await loadImageElement(file);

  const outputWidth = Math.max(1, Math.round(options.targetWidth ?? img.naturalWidth));
  const outputHeight = Math.max(1, Math.round(options.targetHeight ?? img.naturalHeight));

  const canvas = document.createElement('canvas');
  canvas.width = outputWidth;
  canvas.height = outputHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable on this browser.');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const outputFormat = resolveOutputFormat(file.type, options.format);

  if (outputFormat === 'image/jpeg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, outputWidth, outputHeight);
  }

  ctx.drawImage(img, 0, 0, outputWidth, outputHeight);

  const clampedQuality = Math.max(0.1, Math.min(1, options.quality));

  if (outputFormat === 'image/png') {
    quantizeCanvasForPng(ctx, outputWidth, outputHeight, clampedQuality);
  }

  const blob = await canvasToBlobAsync(canvas, outputFormat, clampedQuality);

  canvas.width = 0;
  canvas.height = 0;

  return {
    blob,
    width: outputWidth,
    height: outputHeight,
    outputFormat,
  };
}
