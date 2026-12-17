export interface SvgOptimizeOptions {
  precision: number;
  removeComments: boolean;
  removeMetadata: boolean;
}

export interface SvgOptimizeResult {
  optimizedSvg: string;
  originalBytes: number;
  optimizedBytes: number;
  reductionPercent: number;
}

export function optimizeSvgString(
  rawSvg: string,
  options: SvgOptimizeOptions
): SvgOptimizeResult {
  const encoder = new TextEncoder();
  const originalBytes = encoder.encode(rawSvg).length;

  let svg = rawSvg;

  // Always sanitize scripts and inline event handlers for safety
  svg = svg.replace(/<script[\s\S]*?<\/script>/gi, '');
  svg = svg.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // Strip XML declaration and DOCTYPE
  svg = svg.replace(/<\?xml[\s\S]*?\?>/gi, '');
  svg = svg.replace(/<!DOCTYPE[\s\S]*?>/gi, '');

  if (options.removeComments) {
    svg = svg.replace(/<!--[\s\S]*?-->/g, '');
  }

  if (options.removeMetadata) {
    svg = svg.replace(/<metadata[\s\S]*?<\/metadata>/gi, '');
    svg = svg.replace(/<title[\s\S]*?<\/title>/gi, '');
    svg = svg.replace(/<desc[\s\S]*?<\/desc>/gi, '');
    // Strip common editor namespaces/attributes
    svg = svg.replace(/\s+(?:xmlns:)?(?:inkscape|sodipodi|sketch|dc|cc|rdf):[a-z0-9-]+="[^"]*"/gi, '');
    svg = svg.replace(/\s+data-name="[^"]*"/gi, '');
  }

  // Round floating-point numbers inside path/transform attributes
  const precision = Math.max(0, Math.min(4, options.precision));
  svg = svg.replace(/(\d+\.\d{2,})/g, (match) => {
    const num = Number(match);
    if (!Number.isFinite(num)) return match;
    return String(Number(num.toFixed(precision)));
  });

  // Remove empty groups
  svg = svg.replace(/<g\s*>\s*<\/g>/gi, '');

  // Collapse whitespace safely
  svg = svg.replace(/>\s+</g, '><');
  svg = svg.replace(/\s{2,}/g, ' ');
  svg = svg.trim();

  const optimizedBytes = encoder.encode(svg).length;
  const reductionPercent =
    originalBytes > 0
      ? Math.round(((originalBytes - optimizedBytes) / originalBytes) * 100)
      : 0;

  return {
    optimizedSvg: svg,
    originalBytes,
    optimizedBytes,
    reductionPercent,
  };
}
