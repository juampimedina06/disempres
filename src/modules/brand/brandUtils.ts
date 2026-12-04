import type { CSSProperties } from "react";
import type {
  AccessibilityTarget,
  ColorPalette,
  ElevationStyle,
  IconStyle,
  VisualMedium,
} from "../../types/design.ts";
import {
  evaluateContrast,
  hexToRgb,
  type ContrastEvaluation,
} from "../../utils/contrast.ts";

export interface FontOption {
  name: string;
  category: string;
}

export const CURATED_HEADING_FONTS: readonly FontOption[] = [
  { name: "Plus Jakarta Sans", category: "Sans Geométrica" },
  { name: "Space Grotesk", category: "Display Técnica" },
  { name: "Sora", category: "Sans Moderna" },
  { name: "Outfit", category: "Sans Limpia" },
  { name: "Manrope", category: "Sans Precisa" },
  { name: "Inter", category: "Sans Neutra" },
  { name: "Geist", category: "Sans Tecnológica" },
  { name: "Bricolage Grotesque", category: "Display Expresiva" },
  { name: "Syne", category: "Display Vanguardista" },
  { name: "Unbounded", category: "Display Futurista" },
  { name: "Archivo", category: "Grotesca Editorial" },
  { name: "Urbanist", category: "Sans Geométrica" },
  { name: "Montserrat", category: "Sans Geométrica" },
  { name: "Poppins", category: "Sans Amigable" },
  { name: "Raleway", category: "Sans Elegante" },
  { name: "DM Sans", category: "Sans Moderna" },
  { name: "Figtree", category: "Sans Contemporánea" },
  { name: "Lexend", category: "Sans Alta Legibilidad" },
  { name: "Onest", category: "Sans Producto" },
  { name: "Cabinet Grotesk", category: "Display Comercial" },
  { name: "Clash Display", category: "Display Comercial" },
  { name: "Satoshi", category: "Sans Neo-Grotesca" },
  { name: "General Sans", category: "Sans Comercial" },
  { name: "Bebas Neue", category: "Display Condensada" },
  { name: "Oswald", category: "Sans Condensada" },
  { name: "Barlow Condensed", category: "Display Deportiva" },
  { name: "Anton", category: "Impacto Alto" },
  { name: "Playfair Display", category: "Serif Editorial" },
  { name: "Fraunces", category: "Serif Expresiva" },
  { name: "Instrument Serif", category: "Serif Alta Moda" },
  { name: "Cormorant Garamond", category: "Serif Clásica" },
  { name: "DM Serif Display", category: "Serif Contraste" },
  { name: "Newsreader", category: "Serif Periodística" },
  { name: "Bodoni Moda", category: "Serif Lujo" },
  { name: "Cinzel", category: "Serif Monumental" },
  { name: "Libre Baskerville", category: "Serif Tradicional" },
  { name: "Lora", category: "Serif Contemporánea" },
  { name: "Merriweather", category: "Serif Sólida" },
  { name: "Bitter", category: "Slab Serif" },
  { name: "Roboto Slab", category: "Slab Geométrica" },
];

export const CURATED_BODY_FONTS: readonly FontOption[] = [
  { name: "Inter", category: "UI Estándar" },
  { name: "DM Sans", category: "Sans Geométrica" },
  { name: "Plus Jakarta Sans", category: "Sans Amigable" },
  { name: "IBM Plex Sans", category: "Sans Corporativa" },
  { name: "Geist", category: "Sans Tecnológica" },
  { name: "Manrope", category: "Sans Legible" },
  { name: "Work Sans", category: "Sans Editorial" },
  { name: "Figtree", category: "Sans UI Limpia" },
  { name: "Public Sans", category: "Sans Institucional" },
  { name: "Onest", category: "Sans Producto" },
  { name: "Roboto", category: "Sans Universal" },
  { name: "Open Sans", category: "Sans Humanista" },
  { name: "Lato", category: "Sans Cálida" },
  { name: "Source Sans 3", category: "Sans Documentación" },
  { name: "Noto Sans", category: "Sans Multiidioma" },
  { name: "Nunito", category: "Sans Redondeada" },
  { name: "Rubik", category: "Sans Suave" },
  { name: "Outfit", category: "Sans Geométrica" },
  { name: "Poppins", category: "Sans Amigable" },
  { name: "Montserrat", category: "Sans Geométrica" },
  { name: "Lexend", category: "Alta Legibilidad" },
  { name: "Karla", category: "Grotesca Amable" },
  { name: "Mulish", category: "Sans Minimalista" },
  { name: "Heebo", category: "Sans Limpia" },
  { name: "Quicksand", category: "Sans Redondeada" },
  { name: "Satoshi", category: "Sans Comercial" },
  { name: "General Sans", category: "Sans Comercial" },
  { name: "Source Serif 4", category: "Serif Lectura" },
  { name: "Lora", category: "Serif Editorial" },
  { name: "Merriweather", category: "Serif Lectura Larga" },
  { name: "Newsreader", category: "Serif Editorial" },
  { name: "PT Serif", category: "Serif Clásica" },
];

export const CURATED_MONO_FONTS: readonly FontOption[] = [
  { name: "JetBrains Mono", category: "Código y Datos" },
  { name: "IBM Plex Mono", category: "Técnica Financiera" },
  { name: "Fira Code", category: "Desarrollo" },
  { name: "Geist Mono", category: "UI Tecnológica" },
  { name: "Space Mono", category: "Editorial Técnica" },
  { name: "Roboto Mono", category: "Tabular Limpia" },
  { name: "Source Code Pro", category: "Código Legible" },
  { name: "Inconsolata", category: "Humanista Mono" },
  { name: "Cascadia Code", category: "Terminal Moderna" },
  { name: "Azeret Mono", category: "Display Técnica" },
  { name: "Martian Mono", category: "Neo-Grotesca Mono" },
  { name: "Red Hat Mono", category: "Corporativa Técnica" },
  { name: "DM Mono", category: "Geométrica Mono" },
  { name: "Ubuntu Mono", category: "Compacta" },
  { name: "Victor Mono", category: "Cursiva Técnica" },
];

export interface ScaleRatioOption {
  value: number;
  label: string;
  description: string;
}

export const SCALE_RATIO_OPTIONS: readonly ScaleRatioOption[] = [
  { value: 1.125, label: "1.125 · Segunda mayor", description: "Compacta para alta densidad UI" },
  { value: 1.2, label: "1.200 · Tercera menor", description: "Equilibrada para dashboards SaaS" },
  { value: 1.25, label: "1.250 · Tercera mayor", description: "Versátil para producto y marca" },
  { value: 1.333, label: "1.333 · Cuarta justa", description: "Jerarquía editorial pronunciada" },
];

export const HEADING_WEIGHT_OPTIONS: readonly { value: number; label: string }[] = [
  { value: 500, label: "500 · Medio" },
  { value: 600, label: "600 · Seminegrita" },
  { value: 700, label: "700 · Negrita" },
  { value: 800, label: "800 · Extranegrita" },
];

const SYSTEM_FONT_KEYWORDS = new Set([
  "system-ui",
  "sans-serif",
  "serif",
  "monospace",
  "ui-sans-serif",
  "ui-serif",
  "ui-monospace",
  "-apple-system",
  "blinkmacsystemfont",
  "segoe ui",
  "arial",
  "helvetica",
  "helvetica neue",
  "times new roman",
  "georgia",
  "courier new",
  "menlo",
  "consolas",
  "inherit",
]);

/**
 * Builds a Google Fonts CSS2 stylesheet URL for the provided font family names,
 * deduplicating entries and omitting generic system font keywords.
 */
export function buildGoogleFontStylesheetUrl(
  fontNames: readonly string[],
): string | null {
  const seen = new Set<string>();
  const families: string[] = [];

  for (const rawName of fontNames) {
    const cleaned = rawName.trim().replace(/^["']|["']$/g, "");
    if (!cleaned) {
      continue;
    }
    const lower = cleaned.toLowerCase();
    if (SYSTEM_FONT_KEYWORDS.has(lower) || seen.has(lower)) {
      continue;
    }
    seen.add(lower);
    const encoded = encodeURIComponent(cleaned).replace(/%20/g, "+");
    families.push(`family=${encoded}:wght@400;500;600;700;800`);
  }

  if (families.length === 0) {
    return null;
  }

  return `https://fonts.googleapis.com/css2?${families.join("&")}&display=swap`;
}

/**
 * Converts a 3-digit or 6-digit hex color into a guaranteed 6-digit `#rrggbb` string
 * suitable for native `<input type="color">` controls.
 */
export function normalizeHexForPicker(
  hex: string,
  fallback = "#000000",
): string {
  const rgb = hexToRgb(hex);
  if (!rgb) {
    const fallbackRgb = hexToRgb(fallback);
    if (!fallbackRgb) {
      return "#000000";
    }
    return rgbToHex(fallbackRgb.r, fallbackRgb.g, fallbackRgb.b);
  }
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

function rgbToHex(r: number, g: number, b: number): string {
  const toByte = (n: number) => n.toString(16).padStart(2, "0");
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

export interface TypeScaleStep {
  id: "h1" | "h2" | "h3" | "body" | "caption";
  label: string;
  token: string;
  px: number;
  rem: number;
  isHeading: boolean;
  sampleText: string;
}

/**
 * Computes H1, H2, H3, Body, and Caption sizes from base size and modular scale ratio.
 */
export function computeTypeScaleSteps(
  baseSizePx: number,
  scaleRatio: number,
): TypeScaleStep[] {
  const safeBase = Number.isFinite(baseSizePx) && baseSizePx > 0 ? baseSizePx : 16;
  const safeRatio = Number.isFinite(scaleRatio) && scaleRatio > 1 ? scaleRatio : 1.25;

  const round1 = (val: number) => Math.round(val * 10) / 10;
  const toRem = (px: number) => Math.round((px / 16) * 1000) / 1000;

  const definitions: Array<{
    id: TypeScaleStep["id"];
    label: string;
    token: string;
    exponent: number;
    isHeading: boolean;
    sampleText: string;
  }> = [
    {
      id: "h1",
      label: "Titular H1",
      token: "2xl",
      exponent: 3,
      isHeading: true,
      sampleText: "Diseño silencioso de alta precisión",
    },
    {
      id: "h2",
      label: "Subtítulo H2",
      token: "xl",
      exponent: 2,
      isHeading: true,
      sampleText: "Arquitectura visual coherente en cada pantalla",
    },
    {
      id: "h3",
      label: "Sección H3",
      token: "lg",
      exponent: 1,
      isHeading: true,
      sampleText: "Jerarquía clara para decisiones inmediatas",
    },
    {
      id: "body",
      label: "Cuerpo (Body)",
      token: "base",
      exponent: 0,
      isHeading: false,
      sampleText:
        "Cada parámetro tipográfico equilibra legibilidad sostenida, contraste limpio y ritmo vertical.",
    },
    {
      id: "caption",
      label: "Pie / Etiqueta (Caption)",
      token: "sm",
      exponent: -1,
      isHeading: false,
      sampleText: "Actualizado hace 2 min · Tarifa verificada",
    },
  ];

  return definitions.map((def) => {
    const rawPx = safeBase * safeRatio ** def.exponent;
    return {
      id: def.id,
      label: def.label,
      token: def.token,
      px: round1(rawPx),
      rem: toRem(rawPx),
      isHeading: def.isHeading,
      sampleText: def.sampleText,
    };
  });
}

export interface PaletteContrastPair {
  id: string;
  label: string;
  foregroundLabel: string;
  backgroundLabel: string;
  foregroundHex: string;
  backgroundHex: string;
  evaluation: ContrastEvaluation;
  meetsTarget: boolean;
}

/**
 * Evaluates core foreground/background token pairings from a color palette against WCAG 2.1.
 */
export function evaluatePaletteContrastPairs(
  palette: ColorPalette,
  target: AccessibilityTarget,
): PaletteContrastPair[] {
  const definitions: Array<{
    id: string;
    label: string;
    foregroundLabel: string;
    backgroundLabel: string;
    foregroundHex: string;
    backgroundHex: string;
  }> = [
    {
      id: "text-bg",
      label: "Texto Principal / Fondo",
      foregroundLabel: "textPrimary",
      backgroundLabel: "background",
      foregroundHex: palette.textPrimary,
      backgroundHex: palette.background,
    },
    {
      id: "text-sec-bg",
      label: "Texto Secundario / Fondo",
      foregroundLabel: "textSecondary",
      backgroundLabel: "background",
      foregroundHex: palette.textSecondary,
      backgroundHex: palette.background,
    },
    {
      id: "text-surface",
      label: "Texto Principal / Superficie",
      foregroundLabel: "textPrimary",
      backgroundLabel: "surface",
      foregroundHex: palette.textPrimary,
      backgroundHex: palette.surface,
    },
    {
      id: "primary-fg",
      label: "Texto sobre Primario / Primario",
      foregroundLabel: "primaryForeground",
      backgroundLabel: "primary",
      foregroundHex: palette.primaryForeground,
      backgroundHex: palette.primary,
    },
    {
      id: "error-bg",
      label: "Error / Fondo",
      foregroundLabel: "error",
      backgroundLabel: "background",
      foregroundHex: palette.error,
      backgroundHex: palette.background,
    },
    {
      id: "success-bg",
      label: "Éxito / Fondo",
      foregroundLabel: "success",
      backgroundLabel: "background",
      foregroundHex: palette.success,
      backgroundHex: palette.background,
    },
  ];

  return definitions.map((def) => {
    const evaluation = evaluateContrast(def.foregroundHex, def.backgroundHex);
    const meetsTarget =
      target === "AAA" ? evaluation.aaaNormal : evaluation.aaNormal;

    return {
      ...def,
      evaluation,
      meetsTarget,
    };
  });
}

/**
 * Returns a concise Spanish descriptor for a 0-100 bipolar personality axis value.
 */
export function describeAxisBalance(
  value: number,
  leftLabel: string,
  rightLabel: string,
): string {
  const clamped = Math.max(0, Math.min(100, value));
  if (clamped < 25) {
    return `Marcadamente ${leftLabel.toLowerCase()}`;
  }
  if (clamped < 45) {
    return `Tendencia ${leftLabel.toLowerCase()}`;
  }
  if (clamped <= 55) {
    return "Equilibrado";
  }
  if (clamped <= 75) {
    return `Tendencia ${rightLabel.toLowerCase()}`;
  }
  return `Marcadamente ${rightLabel.toLowerCase()}`;
}

/**
 * Computes inline CSS border and shadow properties matching a SurfaceSystem elevation style.
 */
export function getElevationCssStyle(
  elevationStyle: ElevationStyle,
  borderColor = "#2A303E",
): Pick<CSSProperties, "border" | "boxShadow"> {
  switch (elevationStyle) {
    case "flat":
      return {
        border: "1px solid transparent",
        boxShadow: "none",
      };
    case "subtle-border":
      return {
        border: `1px solid ${borderColor}`,
        boxShadow: "none",
      };
    case "soft-shadow":
      return {
        border: `1px solid ${borderColor}`,
        boxShadow: "0 10px 28px -8px rgba(0, 0, 0, 0.42)",
      };
    case "elevated":
      return {
        border: `1px solid ${borderColor}`,
        boxShadow:
          "0 20px 44px -12px rgba(0, 0, 0, 0.62), 0 4px 12px -2px rgba(0, 0, 0, 0.38)",
      };
  }
}

export const ELEVATION_OPTIONS: readonly {
  value: ElevationStyle;
  label: string;
  description: string;
}[] = [
  {
    value: "flat",
    label: "Plano (Flat)",
    description: "Separación por contraste tonal sin bordes ni sombras.",
  },
  {
    value: "subtle-border",
    label: "Borde Sutil (1px)",
    description: "Contorno nítido de 1px ideal para densidad y precisión técnica.",
  },
  {
    value: "soft-shadow",
    label: "Sombra Suave",
    description: "Elevación difusa discreta para separar tarjetas del lienzo.",
  },
  {
    value: "elevated",
    label: "Elevación por Capas",
    description: "Profundidad marcada con doble plano para modales y hojas.",
  },
];

export const ICON_STYLE_OPTIONS: readonly {
  value: IconStyle;
  label: string;
  recommendedStroke: number;
  description: string;
}[] = [
  {
    value: "thin-stroke",
    label: "Trazo Fino",
    recommendedStroke: 1.25,
    description: "Estética editorial y refinada; ideal para lujo o titulares ligeros.",
  },
  {
    value: "regular-stroke",
    label: "Trazo Regular",
    recommendedStroke: 1.75,
    description: "Equilibrio óptimo de legibilidad en web y aplicación móvil.",
  },
  {
    value: "solid",
    label: "Sólido",
    recommendedStroke: 2,
    description: "Relleno de alto impacto para estados activos y navegación móvil.",
  },
  {
    value: "duotone",
    label: "Duotono",
    recommendedStroke: 1.75,
    description: "Contorno nítido combinado con acento traslúcido en segundo plano.",
  },
];

export const VISUAL_MEDIUM_OPTIONS: readonly {
  value: VisualMedium;
  label: string;
  description: string;
}[] = [
  {
    value: "editorial-photo",
    label: "Fotografía Editorial",
    description: "Imágenes reales con dirección de luz cuidada, grano sutil y encuadre intencional.",
  },
  {
    value: "custom-illustration",
    label: "Ilustración a Medida",
    description: "Sistema propio de ilustraciones vectoriales o trazos orgánicos de marca.",
  },
  {
    value: "3d-render",
    label: "Render 3D",
    description: "Objetos volumétricos con materiales táctiles e iluminación de estudio.",
  },
  {
    value: "minimal-abstract",
    label: "Geometría Minimalista",
    description: "Composición abstracta basada en retículas, líneas, tipografía y microformas.",
  },
];

const MAX_LOGO_FILE_BYTES = 1_500_000;

/**
 * Validates an uploaded logo file (SVG or PNG, max 1.5 MB for safe localStorage persistence).
 */
export function validateLogoFile(file: {
  name: string;
  type: string;
  size: number;
}): { ok: true } | { ok: false; error: string } {
  const lowerName = file.name.toLowerCase();
  const isSvg =
    file.type === "image/svg+xml" || lowerName.endsWith(".svg");
  const isPng = file.type === "image/png" || lowerName.endsWith(".png");

  if (!isSvg && !isPng) {
    return {
      ok: false,
      error: "Formato no compatible. Sube un archivo SVG o PNG.",
    };
  }

  if (file.size > MAX_LOGO_FILE_BYTES) {
    return {
      ok: false,
      error:
        "El archivo supera 1.5 MB. Optimiza el SVG o PNG para conservar el almacenamiento local ágil.",
    };
  }

  return { ok: true };
}
