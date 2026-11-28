import { describe, expect, it } from "vitest";
import {
  CURATED_REFERENCES,
  REFERENCE_CATEGORIES,
} from "../data/curatedReferences.ts";
import {
  TEMPLATE_METADATA,
  createProjectFromTemplate,
} from "../data/templates.ts";
import type { TemplateId } from "../types/design.ts";
import { evaluateContrast } from "./contrast.ts";
import {
  exportProjectToCssTokens,
  exportProjectToJson,
  exportProjectToMarkdown,
  parseProjectFromJson,
} from "./exporters.ts";

describe("templates and curated references", () => {
  it("provides metadata and valid accessible color palettes for all 5 templates", () => {
    const expectedIds: TemplateId[] = [
      "general",
      "mobility",
      "saas",
      "fintech",
      "ecommerce",
    ];
    expect(TEMPLATE_METADATA.map((item) => item.id)).toEqual(expectedIds);

    for (const templateId of expectedIds) {
      const project = createProjectFromTemplate(`Demo ${templateId}`, templateId);
      const { light, dark } = project.brand.colors;

      expect(
        evaluateContrast(light.textPrimary, light.background).aaNormal,
      ).toBe(true);
      expect(
        evaluateContrast(light.primaryForeground, light.primary).aaNormal,
      ).toBe(true);
      expect(
        evaluateContrast(dark.textPrimary, dark.background).aaNormal,
      ).toBe(true);
      expect(
        evaluateContrast(dark.primaryForeground, dark.primary).aaNormal,
      ).toBe(true);
    }
  });

  it("configures mobility template with Pasajero & Conductor roles, dark theme, and tabular nums", () => {
    const mobility = createProjectFromTemplate("Vespera", "mobility");
    const roleNames = mobility.brief.roles.map((role) => role.name);
    const flowRoleNames = mobility.flows.map((flow) => flow.roleName);

    expect(mobility.brand.colors.defaultTheme).toBe("dark");
    expect(mobility.brand.typography.useTabularNums).toBe(true);
    expect(roleNames).toEqual(["Pasajero", "Conductor"]);
    expect(flowRoleNames).toEqual(["Pasajero", "Conductor"]);
    expect(mobility.flows[0]?.screens.length).toBeGreaterThanOrEqual(5);
    expect(mobility.flows[1]?.screens.length).toBeGreaterThanOrEqual(5);
  });

  it("includes curated references across every defined category", () => {
    const usedCategories = new Set(CURATED_REFERENCES.map((ref) => ref.category));
    for (const category of REFERENCE_CATEGORIES) {
      expect(usedCategories.has(category)).toBe(true);
    }

    const titles = new Set(CURATED_REFERENCES.map((ref) => ref.title));
    for (const requiredTitle of [
      "Mobbin",
      "Dribbble",
      "Behance",
      "Awwwards",
      "Godly",
      "Uber",
      "Cabify",
      "Bolt",
      "Waze",
      "Blacklane",
      "Wheely",
      "Alto",
      "Revolut",
      "Wise",
      "Nubank",
      "Linear",
      "Raycast",
      "Apple Store",
      "Aesop",
    ]) {
      expect(titles.has(requiredTitle)).toBe(true);
    }
  });
});

describe("exporters", () => {
  it("exports comprehensive Markdown including name, scopes, WCAG ratios, tokens, and flows", () => {
    const project = createProjectFromTemplate("Aurelia Traslados", "mobility");
    const markdown = exportProjectToMarkdown(project);

    expect(markdown).toContain("# Aurelia Traslados — Especificación de Sistema de Diseño");
    expect(markdown).toContain("Marca e Identidad · Aplicación Móvil · Producto Web");
    expect(markdown).toContain("Auditoría WCAG 2.1");
    expect(markdown).toContain("`#C8A45D`");
    expect(markdown).toContain("Pasajero — Solicitud y Seguimiento de Traslado");
    expect(markdown).toContain("Conductor — Operación y Gestión de Servicio");
    expect(markdown).toContain("### Plataforma Web");
    expect(markdown).toContain("### Aplicación Móvil");
  });

  it("filters Platform Specs in Markdown according to active scopes", () => {
    const brandOnly = createProjectFromTemplate("Identidad Pura", "general", [
      "brand",
    ]);
    const brandMarkdown = exportProjectToMarkdown(brandOnly);
    expect(brandMarkdown).not.toContain("### Plataforma Web");
    expect(brandMarkdown).not.toContain("### Aplicación Móvil");
    expect(brandMarkdown).toContain("alcance de Marca");

    const webOnly = createProjectFromTemplate("Portal Web", "saas", ["web"]);
    const webMarkdown = exportProjectToMarkdown(webOnly);
    expect(webMarkdown).toContain("### Plataforma Web");
    expect(webMarkdown).not.toContain("### Aplicación Móvil");
  });

  it("exports valid CSS custom properties with :root and [data-theme=\"dark\"]", () => {
    const project = createProjectFromTemplate("Studio Alpha", "fintech");
    const css = exportProjectToCssTokens(project);

    expect(css).toContain(":root {");
    expect(css).toContain('[data-theme="dark"] {');
    expect(css).toContain(`--color-primary: ${project.brand.colors.light.primary};`);
    expect(css).toContain(`--color-primary: ${project.brand.colors.dark.primary};`);
    expect(css).toContain(`--font-heading: "${project.brand.typography.headingFont}"`);
    expect(css).toContain(`--radius-sheet: ${project.brand.surfaces.borderRadiusSheet}px;`);
  });

  it("round-trips DesignProject through JSON export and parser", () => {
    const project = createProjectFromTemplate("Vespera App", "mobility");
    const json = exportProjectToJson(project);
    const parsed = parseProjectFromJson(json);

    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.project).toEqual(project);
    }

    const wrappedParsed = parseProjectFromJson(JSON.stringify({ project }));
    expect(wrappedParsed.ok).toBe(true);
  });

  it("rejects empty, malformed, or schema-invalid JSON gracefully", () => {
    expect(parseProjectFromJson("   ").ok).toBe(false);
    expect(parseProjectFromJson("{broken json").ok).toBe(false);
    expect(parseProjectFromJson(JSON.stringify({ foo: "bar" })).ok).toBe(false);

    const project = createProjectFromTemplate("Test", "general");
    const badTemplate = { ...project, templateId: "unknown" };
    expect(parseProjectFromJson(JSON.stringify(badTemplate)).ok).toBe(false);

    const badScope = { ...project, scopes: ["desktop-vr"] };
    expect(parseProjectFromJson(JSON.stringify(badScope)).ok).toBe(false);
  });
});
