export function formatBytes(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const index = Math.min(i, sizes.length - 1);
  return `${parseFloat((bytes / Math.pow(k, index)).toFixed(dm))} ${sizes[index]}`;
}

export function calculateReductionPercent(original: number, compressed: number): number {
  if (original <= 0) return 0;
  const diff = original - compressed;
  return Math.round((diff / original) * 100);
}

export function generateJobId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
