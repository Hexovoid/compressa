export type ToolMode = 'compress' | 'target-kb' | 'resize' | 'svg';

export type OutputFormat = 'image/jpeg' | 'image/png' | 'image/webp';

export type JobStatus = 'queued' | 'processing' | 'done' | 'error' | 'cancelled';

export interface ImageJob {
  id: string;
  file: File;
  name: string;
  originalSize: number;
  originalType: string;
  previewUrl: string;
  width?: number;
  height?: number;
  originalHasExif?: boolean;
  originalHasGps?: boolean;
  metadataStripped?: boolean;
  status: JobStatus;
  progress: number;
  compressedBlob?: Blob;
  compressedUrl?: string;
  compressedSize?: number;
  outputFormat?: OutputFormat;
  targetReached?: boolean;
  statusNote?: string;
  errorMessage?: string;
}

export const MAX_BATCH_FILES = 15;

export const SUPPORTED_RASTER_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
] as const;
