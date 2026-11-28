import type { DesignProject, ModuleId, ScreenSpec } from "../types/design.ts";
import { isValidHex } from "./contrast.ts";

export type EditableModuleId = Exclude<ModuleId, "bible">;

export type ModuleCompletionMap = Record<EditableModuleId, number>;

function hasText(value: string | undefined): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.min(100, Math.round(value)));
}

function scoreBooleanChecks(checks: readonly boolean[]): number {
  if (checks.length === 0) {
    return 0;
  }
  const passed = checks.filter(Boolean).length;
  return clampPercent((passed / checks.length) * 100);
}

function scoreBrief(project: DesignProject): number {
  const { brief } = project;
  return scoreBooleanChecks([
    hasText(project.name),
    hasText(project.tagline),
    project.scopes.length > 0,
    hasText(brief.vision),
    hasText(brief.targetAudience),
    hasText(brief.valueProposition),
    hasText(brief.differentiators),
    brief.roles.length > 0,
  ]);
}

function scoreBrand(project: DesignProject): number {
  const { personality, microcopy, logo, colors, typography, surfaces, iconography } =
    project.brand;

  return scoreBooleanChecks([
    hasText(personality.archetype) && hasText(personality.voiceTone),
    personality.doList.some(hasText) && personality.dontList.some(hasText),
    hasText(microcopy.primaryCta) &&
      hasText(microcopy.loadingState) &&
      hasText(microcopy.emptyState) &&
      hasText(microcopy.errorGeneric),
    hasText(microcopy.secondaryCta) &&
      hasText(microcopy.waitingState) &&
      hasText(microcopy.cancellationPrompt) &&
      hasText(microcopy.successToast),
    (hasText(logo.primaryLabel) || hasText(logo.primaryDataUrl)) &&
      hasText(logo.clearSpaceRule) &&
      hasText(logo.monochromeRule) &&
      hasText(logo.avoidRules),
    isValidHex(colors.light.primary) &&
      isValidHex(colors.light.background) &&
      isValidHex(colors.light.textPrimary) &&
      isValidHex(colors.dark.primary) &&
      isValidHex(colors.dark.background) &&
      isValidHex(colors.dark.textPrimary),
    hasText(typography.headingFont) &&
      hasText(typography.bodyFont) &&
      typography.baseSizePx > 0,
    hasText(surfaces.notes) && hasText(iconography.imageryGuidelines),
  ]);
}

function scoreUx(project: DesignProject): number {
  const { uxPatterns, platformSpecs, scopes } = project;
  const checks: boolean[] = [
    hasText(uxPatterns.navigationPattern),
    hasText(uxPatterns.overlayRules),
    hasText(uxPatterns.loadingPattern),
    hasText(uxPatterns.emptyStateRules),
    hasText(uxPatterns.errorRecoveryRules),
    hasText(uxPatterns.feedbackAndHaptics),
    hasText(uxPatterns.chatAndCommsRules),
    hasText(uxPatterns.mapsAndLiveStateRules),
  ];

  if (scopes.includes("web")) {
    checks.push(
      hasText(platformSpecs.web.breakpoints),
      hasText(platformSpecs.web.gridSystem),
      hasText(platformSpecs.web.hoverCursorRules),
      hasText(platformSpecs.web.browserSupport),
    );
  }

  if (scopes.includes("app")) {
    checks.push(
      hasText(platformSpecs.mobile.osGuidelines),
      hasText(platformSpecs.mobile.safeAreaRules),
      hasText(platformSpecs.mobile.thumbZoneNotes),
      hasText(platformSpecs.mobile.nativeGestures),
      platformSpecs.mobile.minTouchTargetPx >= 44,
    );
  }

  return scoreBooleanChecks(checks);
}

function scoreSingleScreen(screen: ScreenSpec): number {
  const checks = [
    hasText(screen.name),
    hasText(screen.purpose),
    screen.keyElements.some(hasText),
    screen.states.some(hasText),
    screen.status !== "pending",
  ];
  return checks.filter(Boolean).length / checks.length;
}

function scoreFlows(project: DesignProject): number {
  if (project.flows.length === 0) {
    return 0;
  }

  const allScreens = project.flows.flatMap((flow) => flow.screens);
  if (allScreens.length === 0) {
    return 20;
  }

  const screenTotal = allScreens.reduce(
    (acc, screen) => acc + scoreSingleScreen(screen),
    0,
  );
  const screenRatio = screenTotal / allScreens.length;

  const { roles } = project.brief;
  if (roles.length === 0) {
    return clampPercent(screenRatio * 100);
  }

  const coveredRoles = roles.filter((role) =>
    project.flows.some(
      (flow) =>
        flow.screens.length > 0 &&
        (flow.roleId === role.id ||
          flow.roleName.trim().toLowerCase() === role.name.trim().toLowerCase()),
    ),
  ).length;
  const roleCoverage = coveredRoles / roles.length;

  return clampPercent((screenRatio * 0.75 + roleCoverage * 0.25) * 100);
}

function scoreReferences(project: DesignProject): number {
  if (project.references.length === 0) {
    return 0;
  }

  const targetCount = 4;
  const points = project.references.reduce((acc, ref) => {
    if (!hasText(ref.title)) {
      return acc;
    }
    const hasContext = hasText(ref.url) || hasText(ref.notes);
    return acc + (hasContext ? 1 : 0.5);
  }, 0);

  return clampPercent(Math.min(100, (points / targetCount) * 100));
}

/**
 * Computes completion percentage (0-100 integer) for each editable studio module.
 */
export function getModuleCompletion(project: DesignProject): ModuleCompletionMap {
  return {
    brief: scoreBrief(project),
    brand: scoreBrand(project),
    ux: scoreUx(project),
    flows: scoreFlows(project),
    references: scoreReferences(project),
  };
}

/**
 * Computes overall project completion percentage (0-100 integer) across the 5 studio modules.
 */
export function getOverallCompletion(project: DesignProject): number {
  const modules = getModuleCompletion(project);
  const values = Object.values(modules);
  if (values.length === 0) {
    return 0;
  }
  const sum = values.reduce((acc, val) => acc + val, 0);
  return clampPercent(sum / values.length);
}
