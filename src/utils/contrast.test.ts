import { describe, expect, it } from "vitest";
import {
  contrastRatio,
  evaluateContrast,
  hexToRgb,
  isValidHex,
  relativeLuminance,
} from "./contrast.ts";

describe("WCAG 2.1 contrast engine", () => {
  describe("hexToRgb and isValidHex", () => {
    it("parses 6-digit hex strings with or without leading hash", () => {
      expect(hexToRgb("#0A0b0E")).toEqual({ r: 10, g: 11, b: 14 });
      expect(hexToRgb("4F46E5")).toEqual({ r: 79, g: 70, b: 229 });
      expect(hexToRgb("  #ffffff  ")).toEqual({ r: 255, g: 255, b: 255 });
    });

    it("expands 3-digit shorthand hex strings", () => {
      expect(hexToRgb("#fff")).toEqual({ r: 255, g: 255, b: 255 });
      expect(hexToRgb("09c")).toEqual({ r: 0, g: 153, b: 204 });
    });

    it("returns null for invalid hex inputs", () => {
      expect(hexToRgb("")).toBeNull();
      expect(hexToRgb("#")).toBeNull();
      expect(hexToRgb("#12")).toBeNull();
      expect(hexToRgb("#1234")).toBeNull();
      expect(hexToRgb("#1234567")).toBeNull();
      expect(hexToRgb("#gggggg")).toBeNull();
      expect(hexToRgb("rgb(255, 255, 255)")).toBeNull();
      expect(isValidHex("#12345")).toBe(false);
    });
  });

  describe("relativeLuminance and contrastRatio", () => {
    it("computes exact luminance bounds for black and white", () => {
      expect(relativeLuminance("#000000")).toBe(0);
      expect(relativeLuminance("#ffffff")).toBe(1);
      expect(relativeLuminance("invalid")).toBe(0);
    });

    it("returns 21 for pure black against pure white regardless of order", () => {
      expect(contrastRatio("#000000", "#ffffff")).toBe(21);
      expect(contrastRatio("#fff", "#000")).toBe(21);
    });

    it("returns 1 when comparing identical colors", () => {
      expect(contrastRatio("#336699", "#369")).toBe(1);
      expect(contrastRatio("#C8A45D", "#c8a45d")).toBe(1);
    });

    it("returns 0 when either hex color is invalid", () => {
      expect(contrastRatio("not-a-color", "#ffffff")).toBe(0);
      expect(contrastRatio("#000000", "#12")).toBe(0);
    });
  });

  describe("evaluateContrast WCAG grades", () => {
    it("assigns AAA when contrast ratio is >= 7", () => {
      const result = evaluateContrast("#000000", "#ffffff");
      expect(result).toEqual({
        ratio: 21,
        aaNormal: true,
        aaLarge: true,
        aaaNormal: true,
        aaaLarge: true,
        grade: "AAA",
      });
    });

    it("assigns AA when contrast ratio is between 4.5 and 6.99", () => {
      const result = evaluateContrast("#767676", "#ffffff");
      expect(result.ratio).toBeCloseTo(4.54, 2);
      expect(result.aaNormal).toBe(true);
      expect(result.aaLarge).toBe(true);
      expect(result.aaaLarge).toBe(true);
      expect(result.aaaNormal).toBe(false);
      expect(result.grade).toBe("AA");
    });

    it("assigns AA Large when contrast ratio is between 3.0 and 4.49", () => {
      const result = evaluateContrast("#777777", "#ffffff");
      expect(result.ratio).toBeGreaterThanOrEqual(3);
      expect(result.ratio).toBeLessThan(4.5);
      expect(result.aaLarge).toBe(true);
      expect(result.aaNormal).toBe(false);
      expect(result.aaaNormal).toBe(false);
      expect(result.grade).toBe("AA Large");
    });

    it("assigns Fail when contrast ratio is below 3.0 or hex is invalid", () => {
      const lowContrast = evaluateContrast("#cccccc", "#ffffff");
      expect(lowContrast.ratio).toBeLessThan(3);
      expect(lowContrast.aaLarge).toBe(false);
      expect(lowContrast.aaNormal).toBe(false);
      expect(lowContrast.grade).toBe("Fail");

      const invalid = evaluateContrast("#bad", "invalid");
      expect(invalid).toEqual({
        ratio: 0,
        aaNormal: false,
        aaLarge: false,
        aaaNormal: false,
        aaaLarge: false,
        grade: "Fail",
      });
    });
  });
});
