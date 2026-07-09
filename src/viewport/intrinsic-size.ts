const FALLBACK = { width: 800, height: 400 };

export function intrinsicSize(svg: SVGSVGElement): { width: number; height: number } {
  const vb = svg.viewBox?.baseVal;
  if (vb && vb.width > 0 && vb.height > 0) {
    return { width: vb.width, height: vb.height };
  }
  const width = svg.width?.baseVal?.value || FALLBACK.width;
  const height = svg.height?.baseVal?.value || FALLBACK.height;
  return { width, height };
}
