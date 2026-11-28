export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export type ContrastGrade = "AAA" | "AA" | "AA Large" | "Fail";

export interface ContrastEvaluation {
  ratio: number;
  aaNormal: boolean;
  aaLarge: boolean;
  aaaNormal: boolean;
  aaaLarge: boolean;
  grade: ContrastGrade;
}

const HEX_SHORT_REGEX = /^[0-9a-fA-F]{3}$/;
const HEX_FULL_REGEX = /^[0-9a-fA-F]{6}$/;

/**
 * Parses a 3-digit or 6-digit hex color string (with or without leading `#`) into 8-bit RGB channels.
 */
export function hexToRgb(hex: string): RgbColor | null {
  const normalized = hex.trim().replace(/^#/, "");

  let expanded: string;
  if (HEX_SHORT_REGEX.test(normalized)) {
    expanded = normalized
      .split("")
      .map((char) => `${char}${char}`)
      .join("");
  } else if (HEX_FULL_REGEX.test(normalized)) {
    expanded = normalized;
  } else {
    return null;
  }

  const r = Number.parseInt(expanded.slice(0, 2), 16);
  const g = Number.parseInt(expanded.slice(2, 4), 16);
  const b = Number.parseInt(expanded.slice(4, 6), 16);

  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return null;
  }

  return { r, g, b };
}

/**
 * Checks whether a string is a valid 3-digit or 6-digit hex color.
 */
export function isValidHex(hex: string): boolean {
  return hexToRgb(hex) !== null;
}

function linearizeChannel(channel255: number): number {
  const srgb = channel255 / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

/**
 * Computes WCAG 2.1 relative luminance in range [0, 1]. Returns 0 if the hex string is invalid.
 */
export function relativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) {
    return 0;
  }

  const r = linearizeChannel(rgb.r);
  const g = linearizeChannel(rgb.g);
  const b = linearizeChannel(rgb.b);

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Computes the WCAG 2.1 contrast ratio rounded to 2 decimal places.
 * Returns 0 when either hex string is invalid.
 */
export function contrastRatio(hexA: string, hexB: string): number {
  if (!isValidHex(hexA) || !isValidHex(hexB)) {
    return 0;
  }

  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);

  const rawRatio = (lighter + 0.05) / (darker + 0.05);
  return Math.round(rawRatio * 100) / 100;
}

/**
 * Evaluates foreground/background contrast against WCAG 2.1 AA and AAA thresholds.
 */
export function evaluateContrast(
  foreground: string,
  background: string,
): ContrastEvaluation {
  const ratio = contrastRatio(foreground, background);
  const aaLarge = ratio >= 3;
  const aaNormal = ratio >= 4.5;
  const aaaLarge = ratio >= 4.5;
  const aaaNormal = ratio >= 7;

  let grade: ContrastGrade = "Fail";
  if (aaaNormal) {
    grade = "AAA";
  } else if (aaNormal) {
    grade = "AA";
  } else if (aaLarge) {
    grade = "AA Large";
  }

  return {
    ratio,
    aaNormal,
    aaLarge,
    aaaNormal,
    aaaLarge,
    grade,
  };
}
