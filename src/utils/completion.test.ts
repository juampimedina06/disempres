import { describe, expect, it } from "vitest";
import { createProjectFromTemplate } from "../data/templates.ts";
import type { DesignProject } from "../types/design.ts";
import { getModuleCompletion, getOverallCompletion } from "./completion.ts";

function makeBlankProject(): DesignProject {
  const base = createProjectFromTemplate("Proyecto Vacío", "general", []);
  return {
    ...base,
    name: "",
    tagline: "",
    scopes: [],
    brief: {
      vision: "",
      targetAudience: "",
      valueProposition: "",
      accessibilityTarget: "AA",
      differentiators: "",
      constraints: "",
      roles: [],
    },
    brand: {
      ...base.brand,
      personality: {
        ...base.brand.personality,
        archetype: "",
        voiceTone: "",
        doList: [],
        dontList: [],
      },
      microcopy: {
        primaryCta: "",
        secondaryCta: "",
        loadingState: "",
        emptyState: "",
        waitingState: "",
        cancellationPrompt: "",
        errorGeneric: "",
        successToast: "",
      },
      logo: {
        ...base.brand.logo,
        primaryLabel: "",
        primaryDataUrl: "",
        clearSpaceRule: "",
        monochromeRule: "",
        avoidRules: "",
      },
      colors: {
        ...base.brand.colors,
        light: { ...base.brand.colors.light, primary: "invalid" },
      },
      typography: {
        ...base.brand.typography,
        headingFont: "",
        bodyFont: "",
        baseSizePx: 0,
      },
      surfaces: {
        ...base.brand.surfaces,
        notes: "",
      },
      iconography: {
        ...base.brand.iconography,
        imageryGuidelines: "",
      },
    },
    uxPatterns: {
      navigationPattern: "",
      overlayRules: "",
      loadingPattern: "",
      emptyStateRules: "",
      errorRecoveryRules: "",
      feedbackAndHaptics: "",
      chatAndCommsRules: "",
      mapsAndLiveStateRules: "",
    },
    flows: [],
    references: [],
  };
}

describe("project completion calculator", () => {
  it("returns 0 across all modules for a completely blank project", () => {
    const blank = makeBlankProject();
    const modules = getModuleCompletion(blank);

    expect(modules).toEqual({
      brief: 0,
      brand: 0,
      ux: 0,
      flows: 0,
      references: 0,
    });
    expect(getOverallCompletion(blank)).toBe(0);
  });

  it("returns bounded integers between 0 and 100 and computes overall average", () => {
    const mobility = createProjectFromTemplate("Aurelia Mobility", "mobility");
    const modules = getModuleCompletion(mobility);
    const values = Object.values(modules);

    for (const value of values) {
      expect(Number.isInteger(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(100);
    }

    const expectedOverall = Math.round(
      values.reduce((sum, val) => sum + val, 0) / values.length,
    );
    expect(getOverallCompletion(mobility)).toBe(expectedOverall);
    expect(modules.brief).toBe(100);
    expect(modules.brand).toBe(100);
    expect(modules.ux).toBe(100);
    expect(modules.references).toBe(100);
    expect(modules.flows).toBeGreaterThanOrEqual(90);
  });

  it("handles partial flows and reference counts accurately", () => {
    const project = createProjectFromTemplate("Parcial", "general");
    const firstFlow = project.flows[0];
    if (!firstFlow) {
      throw new Error("Expected starter flow to exist");
    }

    const flowWithoutScreens: DesignProject = {
      ...project,
      flows: [{ ...firstFlow, screens: [] }],
      references: project.references.slice(0, 1),
    };

    const modules = getModuleCompletion(flowWithoutScreens);
    expect(modules.flows).toBe(20);
    expect(modules.references).toBe(25);
  });

  it("adjusts UX checks according to active project scopes", () => {
    const base = createProjectFromTemplate("Solo Marca", "general", ["brand"]);
    const strippedWebOnly: DesignProject = {
      ...base,
      scopes: ["web"],
      platformSpecs: {
        ...base.platformSpecs,
        web: {
          breakpoints: "",
          gridSystem: "",
          hoverCursorRules: "",
          browserSupport: "",
        },
      },
    };

    expect(getModuleCompletion(base).ux).toBe(100);
    expect(getModuleCompletion(strippedWebOnly).ux).toBeLessThan(100);
  });
});
