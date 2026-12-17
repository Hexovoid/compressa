import type { OutputFormat } from '../types/image';
import { resolveOutputFormat } from './compressionEngine';

export interface TargetKbOptions {
  targetKb: number;
  format: OutputFormat | 'original';
}

export interface TargetKbResult {
  blob: Blob;
  width: number;
  height: number;
  outputFormat: OutputFormat;
  targetReached: boolean;
  statusNote: string;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Unable to decode "${file.name}".`));
    };
    img.src = url;
  });
}

function renderToBlob(
  img: HTMLImageElement,
  width: number,
  height: number,
  format: OutputFormat,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Canvas 2D context unavailable.'));
      return;
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (format === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
    }

    ctx.drawImage(img, 0, 0, width, height);

    if (format === 'image/png' && quality < 0.95) {
      const levels = Math.max(4, Math.min(128, Math.round(Math.pow(quality, 1.4) * 128)));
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

    canvas.toBlob(
      (blob) => {
        canvas.width = 0;
        canvas.height = 0;
        if (!blob) {
          reject(new Error('Failed to encode image blob.'));
          return;
        }
        resolve(blob);
      },
      format,
      quality
    );
  });
}

export async function compressToTargetKb(
  file: File,
  options: TargetKbOptions
): Promise<TargetKbResult> {
  const safeTargetKb = Math.max(2, options.targetKb);
  const targetBytes = Math.floor(safeTargetKb * 1024);

  const img = await loadImage(file);
  const origW = img.naturalWidth;
  const origH = img.naturalHeight;
  const outputFormat = resolveOutputFormat(file.type, options.format);

  const scaleSteps = [1.0, 0.85, 0.7, 0.55, 0.42, 0.3, 0.2, 0.12];

  let smallestCandidate: { blob: Blob; width: number; height: number } | null = null;

  for (const scale of scaleSteps) {
    const w = Math.max(32, Math.round(origW * scale));
    const h = Math.max(32, Math.round(origH * scale));

    const minQualityBlob = await renderToBlob(img, w, h, outputFormat, 0.06);

    if (!smallestCandidate || minQualityBlob.size < smallestCandidate.blob.size) {
      smallestCandidate = { blob: minQualityBlob, width: w, height: h };
    }

    if (minQualityBlob.size <= targetBytes) {
      let low = 0.06;
      let high = 0.96;
      let bestBlob = minQualityBlob;

      for (let iter = 0; iter < 6; iter++) {
        const mid = (low + high) / 2;
        const testBlob = await renderToBlob(img, w, h, outputFormat, mid);

        if (testBlob.size <= targetBytes) {
          bestBlob = testBlob;
          low = mid + 0.02;
        } else {
          high = mid - 0.02;
        }

        if (bestBlob.size >= targetBytes * 0.92 && bestBlob.size <= targetBytes) {
          break;
        }
      }

      const resizedNote =
        scale < 1
          ? `Reached ≤ ${safeTargetKb} KB (auto-scaled to ${w}×${h})`
          : `Reached ≤ ${safeTargetKb} KB at original resolution`;

      return {
        blob: bestBlob,
        width: w,
        height: h,
        outputFormat,
        targetReached: true,
        statusNote: resizedNote,
      };
    }
  }

  const fallback = smallestCandidate!;
  const achievedKb = (fallback.blob.size / 1024).toFixed(1);
  const pngHint =
    outputFormat === 'image/png'
      ? ' Tip: Switch format to JPEG or WebP for much smaller sizes.'
      : '';

  return {
    blob: fallback.blob,
    width: fallback.width,
    height: fallback.height,
    outputFormat,
    targetReached: false,
    statusNote: `Target ${safeTargetKb} KB too low; lowest achievable is ${achievedKb} KB.${pngHint}`,
  };
}
