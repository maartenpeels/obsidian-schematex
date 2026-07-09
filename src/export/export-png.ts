import { serializeSvg, downloadBlob } from "./export-svg";

/** Default raster multiplier so exported PNGs aren't blurry on hi-dpi screens. */
export const DEFAULT_PNG_SCALE = 2;

/** Read the diagram's intrinsic pixel size from the SVG's viewBox (or attrs). */
export function intrinsicSize(svg: SVGSVGElement): { width: number; height: number } {
  const vb = svg.viewBox?.baseVal;
  if (vb && vb.width > 0 && vb.height > 0) {
    return { width: vb.width, height: vb.height };
  }
  const width = svg.width?.baseVal?.value || 800;
  const height = svg.height?.baseVal?.value || 400;
  return { width, height };
}

/**
 * Rasterize an SVG element to a PNG blob by drawing it onto a canvas.
 *
 * schematex SVGs are self-contained (no external image/font refs), so the
 * canvas is never tainted and `toBlob` succeeds. Rejects if the browser can't
 * decode the SVG or produce a blob.
 */
export function svgToPngBlob(svg: SVGSVGElement, scale = DEFAULT_PNG_SCALE): Promise<Blob> {
  const { width, height } = intrinsicSize(svg);
  const svgString = serializeSvg(svg);
  const url = URL.createObjectURL(new Blob([svgString], { type: "image/svg+xml;charset=utf-8" }));

  return new Promise<Blob>((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      try {
        const canvas = (svg.ownerDocument ?? activeDocument).createElement("canvas");
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Could not get a 2D canvas context for PNG export."));
          return;
        }
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Canvas could not be encoded as PNG."));
        }, "image/png");
      } catch (err) {
        reject(err instanceof Error ? err : new Error(String(err)));
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load the diagram for PNG export."));
    };
    image.src = url;
  });
}

/** Rasterize and download an SVG element as a `.png` file. */
export async function downloadPng(
  svg: SVGSVGElement,
  baseName: string,
  scale = DEFAULT_PNG_SCALE,
): Promise<void> {
  const blob = await svgToPngBlob(svg, scale);
  downloadBlob(blob, `${baseName}.png`, svg.ownerDocument?.defaultView ?? activeWindow);
}
