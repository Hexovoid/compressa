export interface ExifScanResult {
  hasExif: boolean;
  hasGps: boolean;
}

/**
 * Lightweight, zero-dependency binary parser to detect EXIF & GPS tags in JPEG files.
 * Non-JPEG files (PNG/WebP) processed via Canvas also strip metadata automatically.
 */
export async function scanMetadata(blob: Blob): Promise<ExifScanResult> {
  const mime = blob.type.toLowerCase();
  if (!mime.includes('jpeg') && !mime.includes('jpg')) {
    return { hasExif: false, hasGps: false };
  }

  try {
    // Only inspect the first 128 KB where JPEG APP1 EXIF headers live
    const slice = blob.slice(0, 128 * 1024);
    const buffer = await slice.arrayBuffer();
    const view = new DataView(buffer);

    // JPEG SOI marker check: 0xFFD8
    if (view.byteLength < 4 || view.getUint16(0, false) !== 0xffd8) {
      return { hasExif: false, hasGps: false };
    }

    let offset = 2;
    let hasExif = false;
    let hasGps = false;

    while (offset + 4 <= view.byteLength) {
      const marker = view.getUint16(offset, false);
      offset += 2;

      // Start of Scan (image pixel data begins) - stop scanning
      if (marker === 0xffda || marker === 0xffd9) {
        break;
      }

      if (offset + 2 > view.byteLength) break;
      const segmentLength = view.getUint16(offset, false);

      // APP1 marker (0xFFE1) holds EXIF data
      if (marker === 0xffe1 && segmentLength >= 8) {
        const start = offset + 2;
        if (
          start + 4 <= view.byteLength &&
          view.getUint8(start) === 0x45 && // E
          view.getUint8(start + 1) === 0x78 && // x
          view.getUint8(start + 2) === 0x69 && // i
          view.getUint8(start + 3) === 0x66 // f
        ) {
          hasExif = true;

          // Scan TIFF payload for GPS IFD pointer tag (0x8825)
          const tiffStart = start + 6;
          if (tiffStart + 8 <= view.byteLength) {
            const endian = view.getUint16(tiffStart, false);
            const littleEndian = endian === 0x4949; // "II"
            const ifdOffset = view.getUint32(tiffStart + 4, littleEndian);
            const ifdStart = tiffStart + ifdOffset;

            if (ifdStart + 2 <= view.byteLength) {
              const entries = view.getUint16(ifdStart, littleEndian);
              for (let i = 0; i < entries; i++) {
                const entryPos = ifdStart + 2 + i * 12;
                if (entryPos + 2 > view.byteLength) break;
                const tag = view.getUint16(entryPos, littleEndian);
                if (tag === 0x8825) {
                  hasGps = true;
                  break;
                }
              }
            }
          }
        }
      }

      if (segmentLength < 2) break;
      offset += segmentLength;
    }

    return { hasExif, hasGps };
  } catch {
    return { hasExif: false, hasGps: false };
  }
}
