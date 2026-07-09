import type { FitMode } from "../settings/settings";

export interface FitInput {
  intrinsicWidth: number;
  intrinsicHeight: number;
  containerWidth: number;
  maxHeight: number;
  fitMode: FitMode;
  allowUpscale?: boolean;
}

export interface FitResult {
  scale: number;
  contentWidth: number;
  contentHeight: number;
  viewportHeight: number;
}

export function computeFit(input: FitInput): FitResult {
  const { intrinsicWidth, intrinsicHeight, fitMode, allowUpscale = false } = input;
  const maxHeight = Math.max(1, input.maxHeight);

  if (intrinsicWidth <= 0 || intrinsicHeight <= 0) {
    return { scale: 1, contentWidth: 0, contentHeight: 0, viewportHeight: maxHeight };
  }

  const containerWidth = input.containerWidth > 0 ? input.containerWidth : intrinsicWidth;
  const widthScale = containerWidth / intrinsicWidth;
  const heightScale = maxHeight / intrinsicHeight;
  const cap = allowUpscale ? Infinity : 1;

  let scale: number;
  switch (fitMode) {
    case "fit-width":
      scale = Math.min(widthScale, cap);
      break;
    case "actual-size":
      scale = 1;
      break;
    case "fit-contain":
    default:
      scale = Math.min(widthScale, heightScale, cap);
      break;
  }

  const contentWidth = intrinsicWidth * scale;
  const contentHeight = intrinsicHeight * scale;
  const viewportHeight = allowUpscale ? maxHeight : Math.min(contentHeight, maxHeight);

  return { scale, contentWidth, contentHeight, viewportHeight };
}
