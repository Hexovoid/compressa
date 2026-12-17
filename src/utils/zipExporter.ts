import JSZip from 'jszip';
import type { ImageJob } from '../types/image';
import { buildOutputFilename } from '../engines/compressionEngine';

function ensureUniqueFilename(name: string, usedNames: Set<string>): string {
  if (!usedNames.has(name)) {
    usedNames.add(name);
    return name;
  }

  const dotIndex = name.lastIndexOf('.');
  const base = dotIndex > 0 ? name.slice(0, dotIndex) : name;
  const ext = dotIndex > 0 ? name.slice(dotIndex) : '';

  let counter = 2;
  let candidate = `${base}-${counter}${ext}`;
  while (usedNames.has(candidate)) {
    counter++;
    candidate = `${base}-${counter}${ext}`;
  }

  usedNames.add(candidate);
  return candidate;
}

export async function downloadJobsAsZip(jobs: ImageJob[]): Promise<number> {
  const readyJobs = jobs.filter(
    (j) => j.status === 'done' && j.compressedBlob && j.outputFormat
  );

  if (readyJobs.length === 0) {
    throw new Error('No optimized images available to bundle into a ZIP.');
  }

  const zip = new JSZip();
  const usedNames = new Set<string>();

  for (const job of readyJobs) {
    const rawName = buildOutputFilename(job.name, job.outputFormat!);
    const uniqueName = ensureUniqueFilename(rawName, usedNames);
    zip.file(uniqueName, job.compressedBlob!);
  }

  const zipBlob = await zip.generateAsync({
    type: 'blob',
    compression: 'STORE',
  });

  const url = URL.createObjectURL(zipBlob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `compressa-batch-${stamp}.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 5000);

  return readyJobs.length;
}
