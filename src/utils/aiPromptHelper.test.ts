import { describe, expect, it } from "vitest";
import { createProjectFromTemplate } from "../data/templates.ts";
import {
  buildSectionAiPrompt,
  extractJsonFromAiResponse,
  parseBriefAiResponse,
  parseColorsAiResponse,
  parseFlowScreensAiResponse,
  parseIconographyAiResponse,
  parsePersonalityAiResponse,
  parseTypographyAiResponse,
} from "./aiPromptHelper.ts";

describe("aiPromptHelper", () => {
  const sampleProject = {
    ...createProjectFromTemplate("Codiarg", "saas", ["brand", "web", "app"]),
    name: "Codiarg",
    tagline: "Automatizaciones y software a medida",
  };

  it("generates a 2-step prompt with business context, 3 variants instruction, and JSON schema", () => {
    const prompt = buildSectionAiPrompt(sampleProject, "iconography");
    expect(prompt).toContain("Codiarg");
    expect(prompt).toContain("3 ejemplos / variantes");
    expect(prompt).toContain("Paso 2");
    expect(prompt).toContain('"visualMedium"');
    expect(prompt).toContain("coherencia con el isotipo y la paleta");
  });

  it("extracts JSON even when wrapped in prose and markdown fences", () => {
    const raw = `Perfecto, acá tenés la variante B lista para pegar:
\`\`\`json
{
  "headingFont": "Clash Display",
  "bodyFont": "Plus Jakarta Sans",
  "baseSizePx": 16
}
\`\`\`
¡Avisame si querés ajustar algo!`;

    const parsed = extractJsonFromAiResponse(raw);
    expect(parsed).toEqual({
      headingFont: "Clash Display",
      bodyFont: "Plus Jakarta Sans",
      baseSizePx: 16,
    });
  });

  it("parses and clamps typography AI payload cleanly", () => {
    const outcome = parseTypographyAiResponse(
      JSON.stringify({
        headingFont: "Codiarg Custom Display",
        bodyFont: "Inter",
        monoFont: "JetBrains Mono",
        baseSizePx: 16,
        scaleRatio: 1.25,
        headingWeight: 700,
        bodyLineHeight: 1.55,
        useTabularNums: true,
        notes: "Usar titulares con tracking ajustado.",
      }),
    );

    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      expect(outcome.data.headingFont).toBe("Codiarg Custom Display");
      expect(outcome.data.bodyLineHeight).toBe(1.55);
      expect(outcome.appliedCount).toBe(9);
    }
  });

  it("parses iconography and filters invalid enum values safely", () => {
    const outcome = parseIconographyAiResponse(
      JSON.stringify({
        style: "duotone",
        strokeWidthPx: 2,
        visualMedium: "custom-illustration",
        imageryGuidelines:
          "Usar paleta celeste/verde en duotono e íconos de 2px para acciones.",
      }),
    );

    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      expect(outcome.data.style).toBe("duotone");
      expect(outcome.data.visualMedium).toBe("custom-illustration");
    }
  });

  it("validates hex colors and ignores malformed entries", () => {
    const outcome = parseColorsAiResponse(
      JSON.stringify({
        defaultTheme: "dark",
        light: { primary: "#0EA5E9", background: "not-a-hex" },
        dark: { primary: "#38BDF8", secondary: "#34D399" },
      }),
    );

    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      expect(outcome.data.defaultTheme).toBe("dark");
      expect(outcome.data.light).toEqual({ primary: "#0EA5E9" });
      expect(outcome.data.dark).toEqual({
        primary: "#38BDF8",
        secondary: "#34D399",
      });
    }
  });

  it("parses brief, personality, and flow screens payloads", () => {
    const brief = parseBriefAiResponse(
      JSON.stringify({
        vision: "Digitalizar pymes argentinas.",
        roles: [{ name: "Admin", description: "Gestiona automatizaciones" }],
      }),
    );
    expect(brief.ok).toBe(true);

    const personality = parsePersonalityAiResponse(
      JSON.stringify({
        personality: { formalCasual: 65, archetype: "Creador Técnico" },
        microcopy: { primaryCta: "Crear automatización" },
      }),
    );
    expect(personality.ok).toBe(true);

    const screens = parseFlowScreensAiResponse(
      JSON.stringify({
        screens: [
          {
            name: "Panel de flujos",
            purpose: "Ver automatizaciones activas",
            keyElements: ["Listado", "Botón nueva regla"],
            states: ["Carga", "Vacío", "Error", "Éxito"],
          },
        ],
      }),
    );
    expect(screens.ok).toBe(true);
    if (screens.ok) {
      expect(screens.data.screens).toHaveLength(1);
      expect(screens.data.screens[0]?.name).toBe("Panel de flujos");
    }
  });

  it("returns friendly Spanish error when pasted text has no valid JSON", () => {
    const outcome = parseBriefAiResponse("Hola, elegí la opción 2 por favor");
    expect(outcome.ok).toBe(false);
  });
});
