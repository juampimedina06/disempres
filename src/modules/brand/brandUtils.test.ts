import { describe, expect, it } from "vitest";
import type { ColorPalette } from "../../types/design.ts";
import {
  buildGoogleFontStylesheetUrl,
  computeTypeScaleSteps,
  describeAxisBalance,
  evaluatePaletteContrastPairs,
  getElevationCssStyle,
  normalizeHexForPicker,
  validateLogoFile,
} from "./brandUtils.ts";

const SAMPLE_LIGHT_PALETTE: ColorPalette = {
  primary: "#4338CA",
  primaryForeground: "#FFFFFF",
  secondary: "#0F172A",
  accent: "#0284C7",
  background: "#FFFFFF",
  surface: "#F8FAFC",
  surfaceElevated: "#FFFFFF",
  border: "#E2E8F0",
  textPrimary: "#0F172A",
  textSecondary: "#475569",
  success: "#047857",
  warning: "#B45309",
  error: "#B91C1C",
  info: "#0369A1",
};

describe("brandUtils", () => {
  describe("buildGoogleFontStylesheetUrl", () => {
    it("builds a deduplicated Google Fonts CSS2 URL ignoring system font keywords", () => {
      const url = buildGoogleFontStylesheetUrl([
        "Plus Jakarta Sans",
        "Inter",
        "inter",
        "system-ui",
        "JetBrains Mono",
        "  ",
      ]);

      expect(url).toBe(
        "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700;800&display=swap",
      );
    });

    it("returns null when no loadable web fonts are provided", () => {
      expect(buildGoogleFontStylesheetUrl(["", "system-ui", "sans-serif"])).toBeNull();
    });
  });

  describe("normalizeHexForPicker", () => {
    it("expands 3-digit hex codes and normalizes valid 6-digit codes", () => {
      expect(normalizeHexForPicker("#abc")).toBe("#aabbcc");
      expect(normalizeHexForPicker("4F46E5")).toBe("#4f46e5");
    });

    it("falls back cleanly when input hex is incomplete or invalid", () => {
      expect(normalizeHexForPicker("#12", "#336699")).toBe("#336699");
      expect(normalizeHexForPicker("not-hex")).toBe("#000000");
    });
  });

  describe("computeTypeScaleSteps", () => {
    it("computes H1, H2, H3, Body, and Caption steps accurately", () => {
      const steps = computeTypeScaleSteps(16, 1.25);

      expect(steps).toHaveLength(5);
      expect(steps.map((step) => step.id)).toEqual([
        "h1",
        "h2",
        "h3",
        "body",
        "caption",
      ]);

      const h1 = steps[0];
      const body = steps[3];
      const caption = steps[4];

      expect(h1?.px).toBe(31.3);
      expect(body?.px).toBe(16);
      expect(body?.rem).toBe(1);
      expect(caption?.px).toBe(12.8);
    });
  });

  describe("evaluatePaletteContrastPairs", () => {
    it("evaluates all 6 required WCAG pairings and respects AA vs AAA target", () => {
      const aaResults = evaluatePaletteContrastPairs(SAMPLE_LIGHT_PALETTE, "AA");
      expect(aaResults).toHaveLength(6);
      expect(aaResults.every((item) => item.meetsTarget)).toBe(true);

      const aaaResults = evaluatePaletteContrastPairs(
        SAMPLE_LIGHT_PALETTE,
        "AAA",
      );
      const textOnBg = aaaResults.find((item) => item.id === "text-bg");
      const successOnBg = aaaResults.find((item) => item.id === "success-bg");
      expect(textOnBg?.evaluation.grade).toBe("AAA");
      expect(textOnBg?.meetsTarget).toBe(true);
      expect(successOnBg?.evaluation.grade).toBe("AA");
      expect(successOnBg?.meetsTarget).toBe(false);
    });

    it("flags failing contrast pairs accurately", () => {
      const lowContrastPalette: ColorPalette = {
        ...SAMPLE_LIGHT_PALETTE,
        textPrimary: "#CBD5E1",
      };
      const results = evaluatePaletteContrastPairs(lowContrastPalette, "AA");
      const textOnBg = results.find((item) => item.id === "text-bg");

      expect(textOnBg?.evaluation.grade).toBe("Fail");
      expect(textOnBg?.meetsTarget).toBe(false);
    });
  });

  describe("describeAxisBalance", () => {
    it("returns balanced and directional Spanish labels across 0-100", () => {
      expect(describeAxisBalance(10, "Formal", "Cercano")).toBe(
        "Marcadamente formal",
      );
      expect(describeAxisBalance(35, "Formal", "Cercano")).toBe(
        "Tendencia formal",
      );
      expect(describeAxisBalance(50, "Formal", "Cercano")).toBe("Equilibrado");
      expect(describeAxisBalance(65, "Formal", "Cercano")).toBe(
        "Tendencia cercano",
      );
      expect(describeAxisBalance(90, "Formal", "Cercano")).toBe(
        "Marcadamente cercano",
      );
    });
  });

  describe("getElevationCssStyle", () => {
    it("returns distinct border and shadow rules for each elevation preset", () => {
      expect(getElevationCssStyle("flat").boxShadow).toBe("none");
      expect(getElevationCssStyle("subtle-border", "#334155").border).toBe(
        "1px solid #334155",
      );
      expect(getElevationCssStyle("soft-shadow").boxShadow).toContain("rgba");
      expect(getElevationCssStyle("elevated").boxShadow).toContain("rgba");
    });
  });

  describe("validateLogoFile", () => {
    it("accepts SVG and PNG files under 1.5 MB", () => {
      expect(
        validateLogoFile({
          name: "brand.svg",
          type: "image/svg+xml",
          size: 42_000,
        }),
      ).toEqual({ ok: true });

      expect(
        validateLogoFile({
          name: "mark.png",
          type: "image/png",
          size: 300_000,
        }),
      ).toEqual({ ok: true });
    });

    it("rejects unsupported formats and oversized files", () => {
      const badFormat = validateLogoFile({
        name: "photo.jpg",
        type: "image/jpeg",
        size: 50_000,
      });
      expect(badFormat.ok).toBe(false);

      const tooLarge = validateLogoFile({
        name: "huge.png",
        type: "image/png",
        size: 2_000_000,
      });
      expect(tooLarge.ok).toBe(false);
    });
  });
});
