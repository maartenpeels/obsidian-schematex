const SVG_NS = "http://www.w3.org/2000/svg";
const XLINK_NS = "http://www.w3.org/1999/xlink";

/**
 * Serialize an `<svg>` element to a standalone, self-contained SVG document
 * string suitable for saving to a `.svg` file. Ensures the required namespace
 * declarations are present (some render surfaces rely on inherited ones).
 *
 * Pure: takes and returns values only, so it is directly unit-testable.
 */
export function serializeSvg(svg: SVGSVGElement): string {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  if (!clone.getAttribute("xmlns")) clone.setAttribute("xmlns", SVG_NS);
  if (!clone.getAttribute("xmlns:xlink")) clone.setAttribute("xmlns:xlink", XLINK_NS);
  const body = new XMLSerializer().serializeToString(clone);
  return `<?xml version="1.0" encoding="UTF-8"?>\n${body}`;
}

/** Build a downloadable SVG blob from an element. */
export function svgToBlob(svg: SVGSVGElement): Blob {
  return new Blob([serializeSvg(svg)], { type: "image/svg+xml;charset=utf-8" });
}

/** Trigger a browser download of `blob` as `filename`. */
export function downloadBlob(blob: Blob, filename: string, win: Window = activeWindow): void {
  const url = URL.createObjectURL(blob);
  try {
    const a = win.document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    a.classList.add("schematex-visually-hidden");
    win.document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    // Revoke on the next tick so the click has a chance to start the download.
    win.setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}

/** Serialize and download an SVG element as a `.svg` file. */
export function downloadSvg(svg: SVGSVGElement, baseName: string): void {
  downloadBlob(svgToBlob(svg), `${baseName}.svg`, svg.ownerDocument?.defaultView ?? activeWindow);
}
