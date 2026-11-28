import type {
  AccessibilityTarget,
  BrandIdentity,
  ColorPalette,
  DesignProject,
  ElevationStyle,
  IconStyle,
  ModuleId,
  PlatformSpecs,
  ProjectBrief,
  ProjectScope,
  RoleFlow,
  SavedReference,
  ScreenSpec,
  ScreenStatus,
  TemplateId,
  ThemeMode,
  UserRole,
  UxPatterns,
  VisualMedium,
} from "../types/design.ts";
import { getOverallCompletion } from "./completion.ts";
import { evaluateContrast } from "./contrast.ts";

const VALID_SCOPES: readonly ProjectScope[] = ["brand", "web", "app"];
const VALID_TEMPLATES: readonly TemplateId[] = [
  "general",
  "mobility",
  "saas",
  "fintech",
  "ecommerce",
];
const VALID_MODULES: readonly ModuleId[] = [
  "brief",
  "brand",
  "ux",
  "flows",
  "references",
  "bible",
];
const VALID_ACCESSIBILITY: readonly AccessibilityTarget[] = ["AA", "AAA"];
const VALID_THEMES: readonly ThemeMode[] = ["light", "dark", "system"];
const VALID_ELEVATIONS: readonly ElevationStyle[] = [
  "flat",
  "subtle-border",
  "soft-shadow",
  "elevated",
];
const VALID_ICON_STYLES: readonly IconStyle[] = [
  "thin-stroke",
  "regular-stroke",
  "solid",
  "duotone",
];
const VALID_VISUAL_MEDIUMS: readonly VisualMedium[] = [
  "editorial-photo",
  "custom-illustration",
  "3d-render",
  "minimal-abstract",
];
const VALID_SCREEN_STATUSES: readonly ScreenStatus[] = [
  "pending",
  "defined",
  "validated",
];

const SCOPE_LABELS: Record<ProjectScope, string> = {
  brand: "Marca e Identidad",
  web: "Producto Web",
  app: "Aplicación Móvil",
};

const ELEVATION_LABELS: Record<ElevationStyle, string> = {
  flat: "Plano (sin elevación)",
  "subtle-border": "Borde sutil (1px)",
  "soft-shadow": "Sombra suave",
  elevated: "Elevación por capas",
};

const ICON_STYLE_LABELS: Record<IconStyle, string> = {
  "thin-stroke": "Trazo fino",
  "regular-stroke": "Trazo regular",
  solid: "Sólido",
  duotone: "Duotono",
};

const VISUAL_MEDIUM_LABELS: Record<VisualMedium, string> = {
  "editorial-photo": "Fotografía editorial",
  "custom-illustration": "Ilustración a medida",
  "3d-render": "Render 3D",
  "minimal-abstract": "Geometría minimalista",
};

const SCREEN_STATUS_LABELS: Record<ScreenStatus, string> = {
  pending: "Pendiente",
  defined: "Definida",
  validated: "Validada",
};

function formatPaletteTable(label: string, palette: ColorPalette): string[] {
  const tokenRows: Array<[string, string]> = [
    ["primary", palette.primary],
    ["primaryForeground", palette.primaryForeground],
    ["secondary", palette.secondary],
    ["accent", palette.accent],
    ["background", palette.background],
    ["surface", palette.surface],
    ["surfaceElevated", palette.surfaceElevated],
    ["border", palette.border],
    ["textPrimary", palette.textPrimary],
    ["textSecondary", palette.textSecondary],
    ["success", palette.success],
    ["warning", palette.warning],
    ["error", palette.error],
    ["info", palette.info],
  ];

  const contrastChecks: Array<[string, string, string]> = [
    ["textPrimary sobre background", palette.textPrimary, palette.background],
    ["textSecondary sobre background", palette.textSecondary, palette.background],
    ["textPrimary sobre surface", palette.textPrimary, palette.surface],
    ["primaryForeground sobre primary", palette.primaryForeground, palette.primary],
    ["accent sobre surface", palette.accent, palette.surface],
  ];

  const lines: string[] = [
    `### Paleta ${label}`,
    "",
    "| Token | Valor Hex |",
    "| --- | --- |",
    ...tokenRows.map(([token, hex]) => `| \`${token}\` | \`${hex}\` |`),
    "",
    `#### Auditoría WCAG 2.1 (${label})`,
    "",
    "| Par evaluado | Ratio | Nivel |",
    "| --- | --- | --- |",
    ...contrastChecks.map(([pairName, fg, bg]) => {
      const evaluation = evaluateContrast(fg, bg);
      return `| ${pairName} | ${evaluation.ratio.toFixed(2)}:1 | ${evaluation.grade} |`;
    }),
    "",
  ];

  return lines;
}

function formatTypeScale(basePx: number, ratio: number): string[] {
  const safeBase = basePx > 0 ? basePx : 16;
  const safeRatio = ratio > 1 ? ratio : 1.25;
  const steps: Array<[string, number]> = [
    ["xs", safeBase / safeRatio ** 2],
    ["sm", safeBase / safeRatio],
    ["base", safeBase],
    ["lg", safeBase * safeRatio],
    ["xl", safeBase * safeRatio ** 2],
    ["2xl", safeBase * safeRatio ** 3],
    ["3xl", safeBase * safeRatio ** 4],
  ];

  return [
    "| Nivel | Tamaño (px) | Tamaño (rem) |",
    "| --- | --- | --- |",
    ...steps.map(([step, px]) => {
      const roundedPx = Math.round(px * 10) / 10;
      const rem = Math.round((px / 16) * 1000) / 1000;
      return `| \`${step}\` | ${roundedPx}px | ${rem}rem |`;
    }),
  ];
}

function formatBulletList(items: readonly string[], emptyFallback: string): string {
  const cleaned = items.map((item) => item.trim()).filter((item) => item.length > 0);
  if (cleaned.length === 0) {
    return `- ${emptyFallback}`;
  }
  return cleaned.map((item) => `- ${item}`).join("\n");
}

/**
 * Generates an AI-ready, structured Design Specification in Markdown format.
 */
export function exportProjectToMarkdown(project: DesignProject): string {
  const completion = getOverallCompletion(project);
  const scopeText =
    project.scopes.length > 0
      ? project.scopes.map((scope) => SCOPE_LABELS[scope]).join(" · ")
      : "Sin alcances activos";

  const lines: string[] = [
    `# ${project.name} — Especificación de Sistema de Diseño`,
    "",
    `> ${project.tagline || "Sin lema definido."}`,
    "",
    `- **Plantilla base**: \`${project.templateId}\``,
    `- **Alcances activos**: ${scopeText}`,
    `- **Objetivo de accesibilidad**: WCAG ${project.brief.accessibilityTarget}`,
    `- **Completitud estimada**: ${completion}%`,
    `- **Última actualización**: ${project.updatedAt}`,
    "",
    "---",
    "",
    "## 1. Brief Estratégico y Roles",
    "",
    `- **Visión**: ${project.brief.vision || "Por definir"}`,
    `- **Público objetivo**: ${project.brief.targetAudience || "Por definir"}`,
    `- **Propuesta de valor**: ${project.brief.valueProposition || "Por definir"}`,
    `- **Diferenciadores**: ${project.brief.differentiators || "Por definir"}`,
    `- **Restricciones técnicas/operativas**: ${project.brief.constraints || "Por definir"}`,
    "",
    "### Roles de Usuario",
    "",
    ...(project.brief.roles.length > 0
      ? project.brief.roles.map(
          (role) => `- **${role.name}**: ${role.description || "Sin descripción."}`,
        )
      : ["- No hay roles definidos."]),
    "",
    "## 2. Identidad de Marca, Voz y Microcopy",
    "",
    `- **Arquetipo**: ${project.brand.personality.archetype || "Por definir"}`,
    `- **Tono de voz**: ${project.brand.personality.voiceTone || "Por definir"}`,
    `- **Ejes de personalidad (0-100)**: Formal/Casual=${project.brand.personality.formalCasual}, Lujo/Accesible=${project.brand.personality.luxuryAccessible}, Editorial/Utilitario=${project.brand.personality.editorialUtilitarian}, Sereno/Enérgico=${project.brand.personality.calmEnergetic}`,
    "",
    "### Qué hacer (Do)",
    formatBulletList(project.brand.personality.doList, "Sin directrices definidas."),
    "",
    "### Qué evitar (Don't)",
    formatBulletList(project.brand.personality.dontList, "Sin restricciones definidas."),
    "",
    "### Banco de Microcopy",
    "",
    "| Contexto | Texto definido |",
    "| --- | --- |",
    `| CTA principal | ${project.brand.microcopy.primaryCta} |`,
    `| CTA secundario | ${project.brand.microcopy.secondaryCta} |`,
    `| Estado de carga | ${project.brand.microcopy.loadingState} |`,
    `| Estado vacío | ${project.brand.microcopy.emptyState} |`,
    `| Estado de espera | ${project.brand.microcopy.waitingState} |`,
    `| Confirmación de cancelación | ${project.brand.microcopy.cancellationPrompt} |`,
    `| Error genérico | ${project.brand.microcopy.errorGeneric} |`,
    `| Aviso de éxito | ${project.brand.microcopy.successToast} |`,
    "",
    "## 3. Sistema de Logotipo",
    "",
    `- **Logotipo principal**: ${project.brand.logo.primaryLabel || "Por definir"} ${project.brand.logo.primaryDataUrl ? "(archivo cargado)" : ""}`.trim(),
    `- **Isotipo / Símbolo**: ${project.brand.logo.isotypeLabel || "Por definir"} ${project.brand.logo.isotypeDataUrl ? "(archivo cargado)" : ""}`.trim(),
    `- **Área de respeto**: ${project.brand.logo.clearSpaceRule || "Por definir"}`,
    `- **Tamaño mínimo**: ${project.brand.logo.minSizePx}px`,
    `- **Regla monocromática**: ${project.brand.logo.monochromeRule || "Por definir"}`,
    `- **Usos prohibidos**: ${project.brand.logo.avoidRules || "Por definir"}`,
    "",
    "## 4. Sistema de Color y Contraste WCAG",
    "",
    `- **Tema predeterminado**: \`${project.brand.colors.defaultTheme}\``,
    "",
    ...formatPaletteTable("Modo Claro", project.brand.colors.light),
    ...formatPaletteTable("Modo Oscuro", project.brand.colors.dark),
    "## 5. Tipografía y Escala Modular",
    "",
    `- **Fuente de titulares**: \`${project.brand.typography.headingFont}\` (peso ${project.brand.typography.headingWeight})`,
    `- **Fuente de cuerpo**: \`${project.brand.typography.bodyFont}\` (interlineado ${project.brand.typography.bodyLineHeight})`,
    `- **Fuente monoespaciada**: \`${project.brand.typography.monoFont}\``,
    `- **Tamaño base**: ${project.brand.typography.baseSizePx}px · **Ratio modular**: ${project.brand.typography.scaleRatio}`,
    `- **Cifras tabulares (\`tabular-nums\`)**: ${project.brand.typography.useTabularNums ? "Sí (obligatorio en datos y tarifas)" : "No"}`,
    `- **Notas**: ${project.brand.typography.notes || "Sin notas."}`,
    "",
    ...formatTypeScale(
      project.brand.typography.baseSizePx,
      project.brand.typography.scaleRatio,
    ),
    "",
    "## 6. Superficies, Geometría e Iconografía",
    "",
    `- **Radios de borde**: SM \`${project.brand.surfaces.borderRadiusSm}px\` · MD \`${project.brand.surfaces.borderRadiusMd}px\` · LG \`${project.brand.surfaces.borderRadiusLg}px\` · Sheet \`${project.brand.surfaces.borderRadiusSheet}px\``,
    `- **Estilo de elevación**: ${ELEVATION_LABELS[project.brand.surfaces.elevationStyle]}`,
    `- **Desenfoque de vidrio (glassmorphism)**: ${project.brand.surfaces.useGlassBlur ? `Activo (${project.brand.surfaces.blurIntensityPx}px)` : "Desactivado"}`,
    `- **Notas de superficie**: ${project.brand.surfaces.notes || "Sin notas."}`,
    `- **Estilo de iconografía**: ${ICON_STYLE_LABELS[project.brand.iconography.style]} (${project.brand.iconography.strokeWidthPx}px de trazo)`,
    `- **Medio visual**: ${VISUAL_MEDIUM_LABELS[project.brand.iconography.visualMedium]}`,
    `- **Estilo de mapas**: ${project.brand.iconography.mapStyleNotes || "No aplica."}`,
    `- **Directrices de imagen**: ${project.brand.iconography.imageryGuidelines || "Sin directrices."}`,
    "",
    "## 7. Patrones UX y Estados del Sistema",
    "",
    `- **Navegación**: ${project.uxPatterns.navigationPattern || "Por definir"}`,
    `- **Overlays, modales y hojas**: ${project.uxPatterns.overlayRules || "Por definir"}`,
    `- **Estados de carga**: ${project.uxPatterns.loadingPattern || "Por definir"}`,
    `- **Estados vacíos**: ${project.uxPatterns.emptyStateRules || "Por definir"}`,
    `- **Recuperación ante errores**: ${project.uxPatterns.errorRecoveryRules || "Por definir"}`,
    `- **Retroalimentación y háptica**: ${project.uxPatterns.feedbackAndHaptics || "Por definir"}`,
    `- **Chat y notificaciones**: ${project.uxPatterns.chatAndCommsRules || "Por definir"}`,
    `- **Mapas y estado en vivo**: ${project.uxPatterns.mapsAndLiveStateRules || "Por definir"}`,
    "",
    "## 8. Especificaciones de Plataforma",
    "",
  ];

  const hasWeb = project.scopes.includes("web");
  const hasApp = project.scopes.includes("app");

  if (!hasWeb && !hasApp) {
    lines.push(
      "_Proyecto configurado únicamente con alcance de Marca; sin especificaciones de plataforma web o móvil activas._",
      "",
    );
  }

  if (hasWeb) {
    lines.push(
      "### Plataforma Web",
      "",
      `- **Breakpoints**: ${project.platformSpecs.web.breakpoints}`,
      `- **Sistema de retícula**: ${project.platformSpecs.web.gridSystem}`,
      `- **Hover, cursor y foco**: ${project.platformSpecs.web.hoverCursorRules}`,
      `- **Compatibilidad de navegadores**: ${project.platformSpecs.web.browserSupport}`,
      "",
    );
  }

  if (hasApp) {
    lines.push(
      "### Aplicación Móvil",
      "",
      `- **Guías de sistema operativo**: ${project.platformSpecs.mobile.osGuidelines}`,
      `- **Área táctil mínima**: ${project.platformSpecs.mobile.minTouchTargetPx}px`,
      `- **Reglas de área segura**: ${project.platformSpecs.mobile.safeAreaRules}`,
      `- **Zona del pulgar**: ${project.platformSpecs.mobile.thumbZoneNotes}`,
      `- **Gestos nativos**: ${project.platformSpecs.mobile.nativeGestures}`,
      "",
    );
  }

  lines.push("## 9. Flujos por Rol y Pantallas Clave", "");

  if (project.flows.length === 0) {
    lines.push("_No hay flujos definidos todavía._", "");
  } else {
    for (const flow of project.flows) {
      lines.push(`### ${flow.roleName} — ${flow.category}`, "");
      if (flow.screens.length === 0) {
        lines.push("_Sin pantallas definidas en este flujo._", "");
      } else {
        for (const screen of flow.screens) {
          lines.push(
            `#### ${screen.name} (${SCREEN_STATUS_LABELS[screen.status]})`,
            "",
            `- **Propósito**: ${screen.purpose || "Por definir"}`,
            `- **Elementos clave**: ${screen.keyElements.length > 0 ? screen.keyElements.join(", ") : "Ninguno"}`,
            `- **Estados contemplados**: ${screen.states.length > 0 ? screen.states.join(", ") : "Ninguno"}`,
            "",
          );
        }
      }
    }
  }

  lines.push("## 10. Referencias Guardadas", "");

  if (project.references.length === 0) {
    lines.push("_No hay referencias guardadas todavía._", "");
  } else {
    for (const ref of project.references) {
      lines.push(
        `- **${ref.title}** (${ref.category} · módulo \`${ref.sectionTag}\`) — ${ref.url || "Sin URL"}${ref.notes ? ` — _${ref.notes}_` : ""}`,
      );
    }
    lines.push("");
  }

  return lines.join("\n");
}

function formatPaletteVariables(palette: ColorPalette): string[] {
  return [
    `  --color-primary: ${palette.primary};`,
    `  --color-primary-foreground: ${palette.primaryForeground};`,
    `  --color-secondary: ${palette.secondary};`,
    `  --color-accent: ${palette.accent};`,
    `  --color-background: ${palette.background};`,
    `  --color-surface: ${palette.surface};`,
    `  --color-surface-elevated: ${palette.surfaceElevated};`,
    `  --color-border: ${palette.border};`,
    `  --color-text-primary: ${palette.textPrimary};`,
    `  --color-text-secondary: ${palette.textSecondary};`,
    `  --color-success: ${palette.success};`,
    `  --color-warning: ${palette.warning};`,
    `  --color-error: ${palette.error};`,
    `  --color-info: ${palette.info};`,
  ];
}

/**
 * Generates CSS Custom Properties for Light/Dark themes, typography, and surface geometry tokens.
 */
export function exportProjectToCssTokens(project: DesignProject): string {
  const { colors, typography, surfaces } = project.brand;
  const safeBase = typography.baseSizePx > 0 ? typography.baseSizePx : 16;
  const safeRatio = typography.scaleRatio > 1 ? typography.scaleRatio : 1.25;

  const roundPx = (value: number): string =>
    `${Math.round(value * 100) / 100}px`;

  const lines: string[] = [
    `/* Design Tokens — ${project.name} */`,
    `/* Generado: ${project.updatedAt} */`,
    "",
    ":root {",
    "  /* Colores — Modo Claro */",
    ...formatPaletteVariables(colors.light),
    "",
    "  /* Tipografía */",
    `  --font-heading: "${typography.headingFont}", system-ui, sans-serif;`,
    `  --font-body: "${typography.bodyFont}", system-ui, sans-serif;`,
    `  --font-mono: "${typography.monoFont}", ui-monospace, monospace;`,
    `  --text-sm: ${roundPx(safeBase / safeRatio)};`,
    `  --text-base: ${roundPx(safeBase)};`,
    `  --text-lg: ${roundPx(safeBase * safeRatio)};`,
    `  --text-xl: ${roundPx(safeBase * safeRatio ** 2)};`,
    `  --text-2xl: ${roundPx(safeBase * safeRatio ** 3)};`,
    `  --text-3xl: ${roundPx(safeBase * safeRatio ** 4)};`,
    `  --type-scale-ratio: ${safeRatio};`,
    `  --font-weight-heading: ${typography.headingWeight};`,
    `  --line-height-body: ${typography.bodyLineHeight};`,
    `  --font-numeric-variant: ${typography.useTabularNums ? "tabular-nums" : "normal"};`,
    "",
    "  /* Superficies y Radios */",
    `  --radius-sm: ${surfaces.borderRadiusSm}px;`,
    `  --radius-md: ${surfaces.borderRadiusMd}px;`,
    `  --radius-lg: ${surfaces.borderRadiusLg}px;`,
    `  --radius-sheet: ${surfaces.borderRadiusSheet}px;`,
    `  --glass-blur: ${surfaces.useGlassBlur ? `${surfaces.blurIntensityPx}px` : "0px"};`,
    "}",
    "",
    '[data-theme="dark"] {',
    "  /* Colores — Modo Oscuro */",
    ...formatPaletteVariables(colors.dark),
    "}",
    "",
  ];

  return lines.join("\n");
}

/**
 * Serializes a DesignProject to formatted JSON for portable backups.
 */
export function exportProjectToJson(project: DesignProject): string {
  return JSON.stringify(project, null, 2);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isOneOf<T extends string>(
  value: unknown,
  allowed: readonly T[],
): value is T {
  return typeof value === "string" && allowed.includes(value as T);
}

function readString(
  obj: Record<string, unknown>,
  key: string,
  fallback?: string,
): string | null {
  const value = obj[key];
  if (typeof value === "string") {
    return value;
  }
  return fallback !== undefined ? fallback : null;
}

function readNumber(
  obj: Record<string, unknown>,
  key: string,
  fallback?: number,
): number | null {
  const value = obj[key];
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  return fallback !== undefined ? fallback : null;
}

function readBoolean(
  obj: Record<string, unknown>,
  key: string,
  fallback?: boolean,
): boolean | null {
  const value = obj[key];
  if (typeof value === "boolean") {
    return value;
  }
  return fallback !== undefined ? fallback : null;
}

function readStringArray(
  obj: Record<string, unknown>,
  key: string,
): string[] | null {
  const value = obj[key];
  if (!Array.isArray(value)) {
    return null;
  }
  const items: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") {
      return null;
    }
    items.push(item);
  }
  return items;
}

function parseColorPalette(raw: unknown): ColorPalette | null {
  if (!isRecord(raw)) {
    return null;
  }
  const primary = readString(raw, "primary");
  const primaryForeground = readString(raw, "primaryForeground");
  const secondary = readString(raw, "secondary");
  const accent = readString(raw, "accent");
  const background = readString(raw, "background");
  const surface = readString(raw, "surface");
  const surfaceElevated = readString(raw, "surfaceElevated");
  const border = readString(raw, "border");
  const textPrimary = readString(raw, "textPrimary");
  const textSecondary = readString(raw, "textSecondary");
  const success = readString(raw, "success");
  const warning = readString(raw, "warning");
  const error = readString(raw, "error");
  const info = readString(raw, "info");

  if (
    primary === null ||
    primaryForeground === null ||
    secondary === null ||
    accent === null ||
    background === null ||
    surface === null ||
    surfaceElevated === null ||
    border === null ||
    textPrimary === null ||
    textSecondary === null ||
    success === null ||
    warning === null ||
    error === null ||
    info === null
  ) {
    return null;
  }

  return {
    primary,
    primaryForeground,
    secondary,
    accent,
    background,
    surface,
    surfaceElevated,
    border,
    textPrimary,
    textSecondary,
    success,
    warning,
    error,
    info,
  };
}

function parseRoles(raw: unknown): UserRole[] | null {
  if (!Array.isArray(raw)) {
    return null;
  }
  const roles: UserRole[] = [];
  for (const item of raw) {
    if (!isRecord(item)) {
      return null;
    }
    const id = readString(item, "id");
    const name = readString(item, "name");
    const description = readString(item, "description", "");
    if (!id || !name || description === null) {
      return null;
    }
    roles.push({ id, name, description });
  }
  return roles;
}

function parseBrief(raw: unknown): ProjectBrief | null {
  if (!isRecord(raw)) {
    return null;
  }
  const vision = readString(raw, "vision", "");
  const targetAudience = readString(raw, "targetAudience", "");
  const valueProposition = readString(raw, "valueProposition", "");
  const differentiators = readString(raw, "differentiators", "");
  const constraints = readString(raw, "constraints", "");
  const accessibilityTarget = raw["accessibilityTarget"];
  const roles = parseRoles(raw["roles"]);

  if (
    vision === null ||
    targetAudience === null ||
    valueProposition === null ||
    differentiators === null ||
    constraints === null ||
    !isOneOf(accessibilityTarget, VALID_ACCESSIBILITY) ||
    roles === null
  ) {
    return null;
  }

  return {
    vision,
    targetAudience,
    valueProposition,
    accessibilityTarget,
    differentiators,
    constraints,
    roles,
  };
}

function parseBrand(raw: unknown): BrandIdentity | null {
  if (!isRecord(raw)) {
    return null;
  }

  const pRaw = raw["personality"];
  const mRaw = raw["microcopy"];
  const lRaw = raw["logo"];
  const cRaw = raw["colors"];
  const tRaw = raw["typography"];
  const sRaw = raw["surfaces"];
  const iRaw = raw["iconography"];

  if (
    !isRecord(pRaw) ||
    !isRecord(mRaw) ||
    !isRecord(lRaw) ||
    !isRecord(cRaw) ||
    !isRecord(tRaw) ||
    !isRecord(sRaw) ||
    !isRecord(iRaw)
  ) {
    return null;
  }

  const formalCasual = readNumber(pRaw, "formalCasual");
  const luxuryAccessible = readNumber(pRaw, "luxuryAccessible");
  const editorialUtilitarian = readNumber(pRaw, "editorialUtilitarian");
  const calmEnergetic = readNumber(pRaw, "calmEnergetic");
  const archetype = readString(pRaw, "archetype", "");
  const voiceTone = readString(pRaw, "voiceTone", "");
  const doList = readStringArray(pRaw, "doList");
  const dontList = readStringArray(pRaw, "dontList");

  if (
    formalCasual === null ||
    luxuryAccessible === null ||
    editorialUtilitarian === null ||
    calmEnergetic === null ||
    archetype === null ||
    voiceTone === null ||
    doList === null ||
    dontList === null
  ) {
    return null;
  }

  const primaryCta = readString(mRaw, "primaryCta", "");
  const secondaryCta = readString(mRaw, "secondaryCta", "");
  const loadingState = readString(mRaw, "loadingState", "");
  const emptyState = readString(mRaw, "emptyState", "");
  const waitingState = readString(mRaw, "waitingState", "");
  const cancellationPrompt = readString(mRaw, "cancellationPrompt", "");
  const errorGeneric = readString(mRaw, "errorGeneric", "");
  const successToast = readString(mRaw, "successToast", "");

  if (
    primaryCta === null ||
    secondaryCta === null ||
    loadingState === null ||
    emptyState === null ||
    waitingState === null ||
    cancellationPrompt === null ||
    errorGeneric === null ||
    successToast === null
  ) {
    return null;
  }

  const primaryLabel = readString(lRaw, "primaryLabel", "");
  const isotypeLabel = readString(lRaw, "isotypeLabel", "");
  const primaryDataUrl = readString(lRaw, "primaryDataUrl", "");
  const isotypeDataUrl = readString(lRaw, "isotypeDataUrl", "");
  const clearSpaceRule = readString(lRaw, "clearSpaceRule", "");
  const minSizePx = readNumber(lRaw, "minSizePx");
  const monochromeRule = readString(lRaw, "monochromeRule", "");
  const avoidRules = readString(lRaw, "avoidRules", "");

  if (
    primaryLabel === null ||
    isotypeLabel === null ||
    primaryDataUrl === null ||
    isotypeDataUrl === null ||
    clearSpaceRule === null ||
    minSizePx === null ||
    monochromeRule === null ||
    avoidRules === null
  ) {
    return null;
  }

  const defaultTheme = cRaw["defaultTheme"];
  const light = parseColorPalette(cRaw["light"]);
  const dark = parseColorPalette(cRaw["dark"]);

  if (!isOneOf(defaultTheme, VALID_THEMES) || light === null || dark === null) {
    return null;
  }

  const headingFont = readString(tRaw, "headingFont");
  const bodyFont = readString(tRaw, "bodyFont");
  const monoFont = readString(tRaw, "monoFont");
  const baseSizePx = readNumber(tRaw, "baseSizePx");
  const scaleRatio = readNumber(tRaw, "scaleRatio");
  const useTabularNums = readBoolean(tRaw, "useTabularNums");
  const headingWeight = readNumber(tRaw, "headingWeight");
  const bodyLineHeight = readNumber(tRaw, "bodyLineHeight");
  const typographyNotes = readString(tRaw, "notes", "");

  if (
    headingFont === null ||
    bodyFont === null ||
    monoFont === null ||
    baseSizePx === null ||
    scaleRatio === null ||
    useTabularNums === null ||
    headingWeight === null ||
    bodyLineHeight === null ||
    typographyNotes === null
  ) {
    return null;
  }

  const borderRadiusSm = readNumber(sRaw, "borderRadiusSm");
  const borderRadiusMd = readNumber(sRaw, "borderRadiusMd");
  const borderRadiusLg = readNumber(sRaw, "borderRadiusLg");
  const borderRadiusSheet = readNumber(sRaw, "borderRadiusSheet");
  const elevationStyle = sRaw["elevationStyle"];
  const useGlassBlur = readBoolean(sRaw, "useGlassBlur");
  const blurIntensityPx = readNumber(sRaw, "blurIntensityPx");
  const surfaceNotes = readString(sRaw, "notes", "");

  if (
    borderRadiusSm === null ||
    borderRadiusMd === null ||
    borderRadiusLg === null ||
    borderRadiusSheet === null ||
    !isOneOf(elevationStyle, VALID_ELEVATIONS) ||
    useGlassBlur === null ||
    blurIntensityPx === null ||
    surfaceNotes === null
  ) {
    return null;
  }

  const iconStyle = iRaw["style"];
  const strokeWidthPx = readNumber(iRaw, "strokeWidthPx");
  const visualMedium = iRaw["visualMedium"];
  const mapStyleNotes = readString(iRaw, "mapStyleNotes", "");
  const imageryGuidelines = readString(iRaw, "imageryGuidelines", "");

  if (
    !isOneOf(iconStyle, VALID_ICON_STYLES) ||
    strokeWidthPx === null ||
    !isOneOf(visualMedium, VALID_VISUAL_MEDIUMS) ||
    mapStyleNotes === null ||
    imageryGuidelines === null
  ) {
    return null;
  }

  return {
    personality: {
      formalCasual,
      luxuryAccessible,
      editorialUtilitarian,
      calmEnergetic,
      archetype,
      voiceTone,
      doList,
      dontList,
    },
    microcopy: {
      primaryCta,
      secondaryCta,
      loadingState,
      emptyState,
      waitingState,
      cancellationPrompt,
      errorGeneric,
      successToast,
    },
    logo: {
      primaryLabel,
      isotypeLabel,
      primaryDataUrl,
      isotypeDataUrl,
      clearSpaceRule,
      minSizePx,
      monochromeRule,
      avoidRules,
    },
    colors: {
      defaultTheme,
      light,
      dark,
    },
    typography: {
      headingFont,
      bodyFont,
      monoFont,
      baseSizePx,
      scaleRatio,
      useTabularNums,
      headingWeight,
      bodyLineHeight,
      notes: typographyNotes,
    },
    surfaces: {
      borderRadiusSm,
      borderRadiusMd,
      borderRadiusLg,
      borderRadiusSheet,
      elevationStyle,
      useGlassBlur,
      blurIntensityPx,
      notes: surfaceNotes,
    },
    iconography: {
      style: iconStyle,
      strokeWidthPx,
      visualMedium,
      mapStyleNotes,
      imageryGuidelines,
    },
  };
}

function parseUxPatterns(raw: unknown): UxPatterns | null {
  if (!isRecord(raw)) {
    return null;
  }
  const navigationPattern = readString(raw, "navigationPattern", "");
  const overlayRules = readString(raw, "overlayRules", "");
  const loadingPattern = readString(raw, "loadingPattern", "");
  const emptyStateRules = readString(raw, "emptyStateRules", "");
  const errorRecoveryRules = readString(raw, "errorRecoveryRules", "");
  const feedbackAndHaptics = readString(raw, "feedbackAndHaptics", "");
  const chatAndCommsRules = readString(raw, "chatAndCommsRules", "");
  const mapsAndLiveStateRules = readString(raw, "mapsAndLiveStateRules", "");

  if (
    navigationPattern === null ||
    overlayRules === null ||
    loadingPattern === null ||
    emptyStateRules === null ||
    errorRecoveryRules === null ||
    feedbackAndHaptics === null ||
    chatAndCommsRules === null ||
    mapsAndLiveStateRules === null
  ) {
    return null;
  }

  return {
    navigationPattern,
    overlayRules,
    loadingPattern,
    emptyStateRules,
    errorRecoveryRules,
    feedbackAndHaptics,
    chatAndCommsRules,
    mapsAndLiveStateRules,
  };
}

function parsePlatformSpecs(raw: unknown): PlatformSpecs | null {
  if (!isRecord(raw)) {
    return null;
  }
  const webRaw = raw["web"];
  const mobileRaw = raw["mobile"];
  if (!isRecord(webRaw) || !isRecord(mobileRaw)) {
    return null;
  }

  const breakpoints = readString(webRaw, "breakpoints", "");
  const gridSystem = readString(webRaw, "gridSystem", "");
  const hoverCursorRules = readString(webRaw, "hoverCursorRules", "");
  const browserSupport = readString(webRaw, "browserSupport", "");

  const osGuidelines = readString(mobileRaw, "osGuidelines", "");
  const minTouchTargetPx = readNumber(mobileRaw, "minTouchTargetPx");
  const safeAreaRules = readString(mobileRaw, "safeAreaRules", "");
  const thumbZoneNotes = readString(mobileRaw, "thumbZoneNotes", "");
  const nativeGestures = readString(mobileRaw, "nativeGestures", "");

  if (
    breakpoints === null ||
    gridSystem === null ||
    hoverCursorRules === null ||
    browserSupport === null ||
    osGuidelines === null ||
    minTouchTargetPx === null ||
    safeAreaRules === null ||
    thumbZoneNotes === null ||
    nativeGestures === null
  ) {
    return null;
  }

  return {
    web: {
      breakpoints,
      gridSystem,
      hoverCursorRules,
      browserSupport,
    },
    mobile: {
      osGuidelines,
      minTouchTargetPx,
      safeAreaRules,
      thumbZoneNotes,
      nativeGestures,
    },
  };
}

function parseScreens(raw: unknown): ScreenSpec[] | null {
  if (!Array.isArray(raw)) {
    return null;
  }
  const screens: ScreenSpec[] = [];
  for (const item of raw) {
    if (!isRecord(item)) {
      return null;
    }
    const id = readString(item, "id");
    const name = readString(item, "name");
    const purpose = readString(item, "purpose", "");
    const keyElements = readStringArray(item, "keyElements");
    const states = readStringArray(item, "states");
    const status = item["status"];

    if (
      !id ||
      !name ||
      purpose === null ||
      keyElements === null ||
      states === null ||
      !isOneOf(status, VALID_SCREEN_STATUSES)
    ) {
      return null;
    }

    screens.push({ id, name, purpose, keyElements, states, status });
  }
  return screens;
}

function parseFlows(raw: unknown): RoleFlow[] | null {
  if (!Array.isArray(raw)) {
    return null;
  }
  const flows: RoleFlow[] = [];
  for (const item of raw) {
    if (!isRecord(item)) {
      return null;
    }
    const id = readString(item, "id");
    const roleId = readString(item, "roleId");
    const roleName = readString(item, "roleName");
    const category = readString(item, "category", "");
    const screens = parseScreens(item["screens"]);

    if (!id || !roleId || !roleName || category === null || screens === null) {
      return null;
    }

    flows.push({ id, roleId, roleName, category, screens });
  }
  return flows;
}

function parseReferences(raw: unknown): SavedReference[] | null {
  if (!Array.isArray(raw)) {
    return null;
  }
  const refs: SavedReference[] = [];
  for (const item of raw) {
    if (!isRecord(item)) {
      return null;
    }
    const id = readString(item, "id");
    const title = readString(item, "title");
    const url = readString(item, "url", "");
    const category = readString(item, "category", "");
    const sectionTag = item["sectionTag"];
    const notes = readString(item, "notes", "");

    if (
      !id ||
      !title ||
      url === null ||
      category === null ||
      !isOneOf(sectionTag, VALID_MODULES) ||
      notes === null
    ) {
      return null;
    }

    refs.push({ id, title, url, category, sectionTag, notes });
  }
  return refs;
}

/**
 * Validates an unknown parsed JSON object against the DesignProject schema.
 */
export function validateDesignProject(raw: unknown): DesignProject | null {
  if (!isRecord(raw)) {
    return null;
  }

  const candidate = isRecord(raw["project"]) ? raw["project"] : raw;

  const id = readString(candidate, "id");
  const name = readString(candidate, "name");
  const tagline = readString(candidate, "tagline", "");
  const templateId = candidate["templateId"];
  const rawScopes = candidate["scopes"];
  const createdAt = readString(candidate, "createdAt");
  const updatedAt = readString(candidate, "updatedAt");

  if (
    !id ||
    !name ||
    name.trim().length === 0 ||
    tagline === null ||
    !isOneOf(templateId, VALID_TEMPLATES) ||
    !Array.isArray(rawScopes) ||
    !createdAt ||
    !updatedAt
  ) {
    return null;
  }

  const scopes: ProjectScope[] = [];
  for (const scope of rawScopes) {
    if (!isOneOf(scope, VALID_SCOPES)) {
      return null;
    }
    if (!scopes.includes(scope)) {
      scopes.push(scope);
    }
  }

  const brief = parseBrief(candidate["brief"]);
  const brand = parseBrand(candidate["brand"]);
  const uxPatterns = parseUxPatterns(candidate["uxPatterns"]);
  const platformSpecs = parsePlatformSpecs(candidate["platformSpecs"]);
  const flows = parseFlows(candidate["flows"]);
  const references = parseReferences(candidate["references"]);

  if (
    brief === null ||
    brand === null ||
    uxPatterns === null ||
    platformSpecs === null ||
    flows === null ||
    references === null
  ) {
    return null;
  }

  return {
    id,
    name: name.trim(),
    tagline,
    templateId,
    scopes,
    createdAt,
    updatedAt,
    brief,
    brand,
    uxPatterns,
    platformSpecs,
    flows,
    references,
  };
}

/**
 * Parses and validates a JSON string into a DesignProject without throwing.
 */
export function parseProjectFromJson(
  raw: string,
): { ok: true; project: DesignProject } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return {
      ok: false,
      error: "El contenido JSON está vacío.",
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return {
      ok: false,
      error: "El archivo no contiene JSON válido. Verifica la sintaxis.",
    };
  }

  const project = validateDesignProject(parsed);
  if (!project) {
    return {
      ok: false,
      error:
        "El JSON no coincide con la estructura de un proyecto de Design Studio.",
    };
  }

  return { ok: true, project };
}
