import type {
  BrandPersonality,
  ColorPalette,
  ColorSystem,
  DesignProject,
  ElevationStyle,
  IconStyle,
  IconographySystem,
  LogoSystem,
  MicrocopyBank,
  MobilePlatformSpec,
  ProjectBrief,
  ScreenSpec,
  SurfaceSystem,
  ThemeMode,
  TypographySystem,
  UxPatterns,
  VisualMedium,
  WebPlatformSpec,
} from "../types/design.ts";
import { isValidHex } from "./contrast.ts";

export type AiSectionId =
  | "brief"
  | "personality"
  | "logo"
  | "colors"
  | "typography"
  | "surfaces"
  | "iconography"
  | "uxPatterns"
  | "platformWeb"
  | "platformMobile"
  | "flowScreens";

export interface AiFlowContext {
  roleName: string;
  category: string;
}

export interface AiParseResult<T> {
  ok: true;
  data: T;
  appliedCount: number;
}

export interface AiParseError {
  ok: false;
  error: string;
}

export type AiSectionParseOutcome<T> = AiParseResult<T> | AiParseError;

export interface BriefAiPayload {
  vision?: string;
  targetAudience?: string;
  valueProposition?: string;
  differentiators?: string;
  constraints?: string;
  roles?: Array<{ name: string; description: string }>;
}

export interface PersonalityAiPayload {
  personality?: Partial<BrandPersonality>;
  microcopy?: Partial<MicrocopyBank>;
}

export interface FlowScreensAiPayload {
  screens: Array<Pick<ScreenSpec, "name" | "purpose" | "keyElements" | "states">>;
}

const SECTION_META: Record<
  AiSectionId,
  {
    title: string;
    focusInstructions: string;
    jsonSchema: string;
  }
> = {
  brief: {
    title: "Brief del Proyecto y Roles",
    focusInstructions:
      "Ayudame a definir la visión del producto, audiencia objetivo, propuesta de valor, diferenciadores competitivos, restricciones técnicas o de negocio y los roles de usuario principales.",
    jsonSchema: `{
  "vision": "Texto claro de visión del producto",
  "targetAudience": "Descripción del público objetivo",
  "valueProposition": "Propuesta de valor concreta",
  "differentiators": "Qué nos diferencia de la competencia",
  "constraints": "Restricciones técnicas, legales o de negocio",
  "roles": [
    { "name": "Nombre del rol", "description": "Qué necesita y qué hace en el producto" }
  ]
}`,
  },
  personality: {
    title: "Personalidad de Marca, Tono de Voz y Microcopy",
    focusInstructions:
      "Ayudame a definir los ejes de personalidad (0 a 100), el arquetipo, tono de voz, reglas de Qué SÍ / Qué NO decir, y el banco de microcopy para botones, estados y mensajes.",
    jsonSchema: `{
  "personality": {
    "formalCasual": 50,
    "luxuryAccessible": 60,
    "editorialUtilitarian": 55,
    "calmEnergetic": 50,
    "archetype": "Arquetipo de marca",
    "voiceTone": "Descripción breve del tono de voz",
    "doList": ["Regla positiva 1", "Regla positiva 2", "Regla positiva 3"],
    "dontList": ["Qué evitar 1", "Qué evitar 2", "Qué evitar 3"]
  },
  "microcopy": {
    "primaryCta": "Texto del botón principal",
    "secondaryCta": "Texto del botón secundario",
    "loadingState": "Mensaje de carga",
    "emptyState": "Mensaje cuando no hay datos",
    "waitingState": "Mensaje de espera",
    "cancellationPrompt": "Pregunta de confirmación al cancelar",
    "errorGeneric": "Mensaje claro de error con salida",
    "successToast": "Confirmación breve de éxito"
  }
}`,
  },
  logo: {
    title: "Reglas de Logotipo e Isotipo",
    focusInstructions:
      "Ayudame a definir las reglas de área de respeto (clearspace), tamaño mínimo en píxeles, versión monocromática y usos prohibidos del logotipo e isotipo.",
    jsonSchema: `{
  "primaryLabel": "Nombre o etiqueta del logotipo principal",
  "isotypeLabel": "Nombre o descripción del isotipo/símbolo",
  "clearSpaceRule": "Regla de margen libre alrededor del logo",
  "minSizePx": 24,
  "monochromeRule": "Cuándo y cómo usar el logo en blanco o negro puro",
  "avoidRules": "Usos prohibidos (deformaciones, sombras, fondos sin contraste, etc.)"
}`,
  },
  colors: {
    title: "Paleta de Color Semántica (Modo Claro y Modo Oscuro)",
    focusInstructions:
      "Ayudame a elegir una paleta coherente con la marca en formato HEX (#RRGGBB) para modo claro y modo oscuro, cuidando el contraste WCAG entre fondo, superficies, texto y botón primario.",
    jsonSchema: `{
  "defaultTheme": "dark",
  "light": {
    "primary": "#0EA5E9",
    "primaryForeground": "#FFFFFF",
    "secondary": "#10B981",
    "accent": "#0284C7",
    "background": "#F8FAFC",
    "surface": "#FFFFFF",
    "surfaceElevated": "#F1F5F9",
    "border": "#E2E8F0",
    "textPrimary": "#0F172A",
    "textSecondary": "#475569",
    "success": "#16A34A",
    "warning": "#D97706",
    "error": "#DC2626",
    "info": "#2563EB"
  },
  "dark": {
    "primary": "#38BDF8",
    "primaryForeground": "#082F49",
    "secondary": "#34D399",
    "accent": "#22D3EE",
    "background": "#0B0F17",
    "surface": "#121826",
    "surfaceElevated": "#1B2336",
    "border": "#263147",
    "textPrimary": "#F8FAFC",
    "textSecondary": "#94A3B8",
    "success": "#4ADE80",
    "warning": "#FBBF24",
    "error": "#F87171",
    "info": "#60A5FA"
  }
}`,
  },
  typography: {
    title: "Tipografía y Escala Modular",
    focusInstructions:
      "Ayudame a elegir la combinación tipográfica (titulares, cuerpo y monoespaciada), el tamaño base, proporción de escala (1.125, 1.2, 1.25 o 1.333), peso de títulos, interlineado y notas de uso.",
    jsonSchema: `{
  "headingFont": "Nombre exacto de la fuente de titulares",
  "bodyFont": "Nombre exacto de la fuente de cuerpo",
  "monoFont": "Nombre exacto de la fuente monoespaciada",
  "baseSizePx": 16,
  "scaleRatio": 1.25,
  "headingWeight": 700,
  "bodyLineHeight": 1.5,
  "useTabularNums": true,
  "notes": "Reglas prácticas de jerarquía, mayúsculas, números y lectura"
}`,
  },
  surfaces: {
    title: "Geometría, Radios de Borde y Superficies",
    focusInstructions:
      "Ayudame a definir los radios de borde (SM, MD, LG, Sheet en px), el estilo de elevación (flat, subtle-border, soft-shadow o elevated), si conviene usar glassmorphism/blur y notas de superficie.",
    jsonSchema: `{
  "borderRadiusSm": 6,
  "borderRadiusMd": 12,
  "borderRadiusLg": 18,
  "borderRadiusSheet": 24,
  "elevationStyle": "subtle-border",
  "useGlassBlur": false,
  "blurIntensityPx": 12,
  "notes": "Reglas de bordes, sombras, separación de tarjetas y profundidad"
}`,
  },
  iconography: {
    title: "Iconografía, Ilustración y Dirección de Arte",
    focusInstructions:
      "Ayudame a definir el estilo de íconos (thin-stroke, regular-stroke, solid o duotone), grosor de trazo en px, medio visual principal (editorial-photo, custom-illustration, 3d-render o minimal-abstract) y directrices concretas incluyendo: coherencia con el isotipo y la paleta, cuándo usar ilustración vs. ícono, y límite de detalle en tamaños chicos.",
    jsonSchema: `{
  "style": "duotone",
  "strokeWidthPx": 2,
  "visualMedium": "custom-illustration",
  "mapStyleNotes": "Notas de estilo para mapas o visualizaciones (o 'No aplica')",
  "imageryGuidelines": "Coherencia con isotipo y paleta; cuándo usar ilustración vs. ícono; límite de detalle en tamaños chicos y fondos cargados."
}`,
  },
  uxPatterns: {
    title: "Patrones UX y Estados del Sistema",
    focusInstructions:
      "Ayudame a definir las reglas de navegación, overlays/modales/bottom sheets, estados de carga, estados vacíos, recuperación ante errores, retroalimentación/háptica, mensajería/notificaciones y mapas o estados en vivo.",
    jsonSchema: `{
  "navigationPattern": "Estructura de navegación principal",
  "overlayRules": "Cuándo usar modal, drawer o bottom sheet",
  "loadingPattern": "Uso de skeletons, spinners y bloqueo de botones",
  "emptyStateRules": "Estructura de estados vacíos y acción sugerida",
  "errorRecoveryRules": "Cómo mostrar errores sin perder datos del usuario",
  "feedbackAndHaptics": "Toasts, confirmaciones y respuesta háptica",
  "chatAndCommsRules": "Reglas de notificaciones, alertas o chat",
  "mapsAndLiveStateRules": "Comportamiento en tiempo real o mapas (o 'No aplica')"
}`,
  },
  platformWeb: {
    title: "Especificaciones de Plataforma Web",
    focusInstructions:
      "Ayudame a definir los breakpoints responsivos, el sistema de grillas/columnas, reglas de hover/foco/cursor y soporte de navegadores para la versión Web.",
    jsonSchema: `{
  "breakpoints": "Puntos de corte (ej. sm 640px, md 768px, lg 1024px, xl 1280px)",
  "gridSystem": "Sistema de columnas, ancho máximo y márgenes",
  "hoverCursorRules": "Reglas de hover, focus-visible y estados interactivos",
  "browserSupport": "Navegadores y versiones soportadas"
}`,
  },
  platformMobile: {
    title: "Especificaciones de Plataforma Móvil (App)",
    focusInstructions:
      "Ayudame a definir las guías de sistema operativo (iOS HIG / Material 3), tamaño mínimo de área táctil en px, safe areas, zona del pulgar y gestos nativos.",
    jsonSchema: `{
  "osGuidelines": "Criterios de adaptación iOS HIG y Material 3",
  "minTouchTargetPx": 48,
  "safeAreaRules": "Manejo de notch, barra de estado y home indicator",
  "thumbZoneNotes": "Ubicación de acciones primarias en zona cómoda del pulgar",
  "nativeGestures": "Gestos nativos (swipe back, pull-to-refresh, arrastre de sheets)"
}`,
  },
  flowScreens: {
    title: "Pantallas del Flujo de Usuario",
    focusInstructions:
      "Ayudame a listar las pantallas clave para este flujo, indicando para cada una su nombre, propósito para el usuario, elementos clave de interfaz y estados obligatorios.",
    jsonSchema: `{
  "screens": [
    {
      "name": "Nombre de la pantalla",
      "purpose": "Qué objetivo cumple el usuario en esta vista",
      "keyElements": ["Elemento 1", "Elemento 2", "Elemento 3"],
      "states": ["Carga", "Vacío", "Error", "Éxito"]
    }
  ]
}`,
  },
};

function buildBusinessContextBlock(
  project: DesignProject,
  flowContext?: AiFlowContext,
): string {
  const scopesLabel = project.scopes
    .map((scope) =>
      scope === "brand" ? "Marca" : scope === "web" ? "Web" : "App Móvil",
    )
    .join(", ");

  const lines: string[] = [
    `- Proyecto: ${project.name || "Sin nombre aún"}`,
    `- Tagline / Bajada: ${project.tagline || "Sin definir"}`,
    `- Alcances activos: ${scopesLabel}`,
    `- Visión: ${project.brief.vision || "Sin definir"}`,
    `- Público objetivo: ${project.brief.targetAudience || "Sin definir"}`,
    `- Propuesta de valor: ${project.brief.valueProposition || "Sin definir"}`,
    `- Diferenciadores: ${project.brief.differentiators || "Sin definir"}`,
    `- Accesibilidad objetivo: WCAG ${project.brief.accessibilityTarget}`,
  ];

  if (project.brand.personality.archetype || project.brand.personality.voiceTone) {
    lines.push(
      `- Personalidad actual: ${project.brand.personality.archetype || "Sin arquetipo"} · Tono: ${project.brand.personality.voiceTone || "Sin definir"}`,
    );
  }

  const activePalette =
    project.brand.colors.defaultTheme === "light"
      ? project.brand.colors.light
      : project.brand.colors.dark;
  lines.push(
    `- Paleta actual (${project.brand.colors.defaultTheme}): primario ${activePalette.primary}, secundario ${activePalette.secondary}, acento ${activePalette.accent}, fondo ${activePalette.background}`,
  );

  if (project.brand.typography.headingFont || project.brand.typography.bodyFont) {
    lines.push(
      `- Tipografía actual: Titulares "${project.brand.typography.headingFont || "Sin definir"}" · Cuerpo "${project.brand.typography.bodyFont || "Sin definir"}"`,
    );
  }

  if (flowContext) {
    lines.push(
      `- Flujo actual a diseñar: Rol "${flowContext.roleName}" · Categoría "${flowContext.category}"`,
    );
  }

  return lines.join("\n");
}

/**
 * Generates a contextual 2-step AI prompt for a specific design studio section:
 * Step 1: Always asks the AI for 3 concrete variants tailored to the business context.
 * Step 2: Instructs the AI to return an exact JSON schema once the user picks a variant,
 * so the user can paste it back to auto-fill all fields in the section.
 */
export function buildSectionAiPrompt(
  project: DesignProject,
  section: AiSectionId,
  flowContext?: AiFlowContext,
): string {
  const meta = SECTION_META[section];
  const contextBlock = buildBusinessContextBlock(project, flowContext);

  return [
    `Actuá como Director de Diseño de Producto (UX/UI y Branding) experto en bajar decisiones técnicas a lenguaje claro.`,
    ``,
    `## Contexto de mi negocio y proyecto`,
    contextBlock,
    ``,
    `## Sección a definir: ${meta.title}`,
    meta.focusInstructions,
    ``,
    `## Dinámica obligatoria en 2 pasos`,
    `### Paso 1 (hacelo ahora):`,
    `1. Proponeme SIEMPRE **3 ejemplos / variantes bien diferenciadas** (Opción A, Opción B y Opción C) pensadas específicamente para la lógica, rubro, gustos y coherencia de mi negocio.`,
    `2. Para cada opción, explicame en criollo y sin tecnicismos raros por qué funciona, qué transmite y qué tradeoff tiene.`,
    `3. Al final, preguntame cuál opción elijo (o si quiero mezclar partes de varias). Todavía NO me devuelvas el JSON final en este paso.`,
    ``,
    `### Paso 2 (cuando yo te confirme qué variante elegí):`,
    `Cuando yo te diga cuál variante quiero, devolveme **ÚNICAMENTE** un bloque \`\`\`json ... \`\`\` válido y completo con esta estructura exacta (sin comentarios dentro del JSON) para que pueda pegarlo en mi herramienta y auto-rellenar todos los campos:`,
    ``,
    `\`\`\`json`,
    meta.jsonSchema,
    `\`\`\``,
  ].join("\n");
}

/**
 * Extracts and parses a JSON object from an AI response that may include
 * markdown code fences or surrounding conversational text.
 */
export function extractJsonFromAiResponse(raw: string): Record<string, unknown> | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  const candidates: string[] = [];

  // 1. Prefer fenced ```json ... ``` or ``` ... ``` blocks
  const fenceRegex = /```(?:json)?\s*([\s\S]*?)```/gi;
  let match: RegExpExecArray | null = fenceRegex.exec(trimmed);
  while (match !== null) {
    if (match[1]?.trim()) {
      candidates.push(match[1].trim());
    }
    match = fenceRegex.exec(trimmed);
  }

  // 2. Try the whole trimmed string
  candidates.push(trimmed);

  // 3. Try outermost { ... } slice
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    candidates.push(trimmed.slice(firstBrace, lastBrace + 1));
  }

  for (const candidate of candidates) {
    try {
      const parsed: unknown = JSON.parse(candidate);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      // Try next candidate
    }
  }

  return null;
}

function asNonEmptyString(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function asClampedNumber(
  value: unknown,
  min: number,
  max: number,
  round = true,
): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return undefined;
  }
  const clamped = Math.max(min, Math.min(max, value));
  return round ? Math.round(clamped) : clamped;
}

function asStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }
  const items = value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  return items.length > 0 ? items : undefined;
}

function parsePalettePatch(raw: unknown): Partial<ColorPalette> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }
  const obj = raw as Record<string, unknown>;
  const keys: Array<keyof ColorPalette> = [
    "primary",
    "primaryForeground",
    "secondary",
    "accent",
    "background",
    "surface",
    "surfaceElevated",
    "border",
    "textPrimary",
    "textSecondary",
    "success",
    "warning",
    "error",
    "info",
  ];
  const patch: Partial<ColorPalette> = {};
  for (const key of keys) {
    const val = asNonEmptyString(obj[key]);
    if (val && isValidHex(val)) {
      patch[key] = val;
    }
  }
  return patch;
}

const VALID_THEME_MODES = new Set<ThemeMode>(["light", "dark", "system"]);
const VALID_ELEVATIONS = new Set<ElevationStyle>([
  "flat",
  "subtle-border",
  "soft-shadow",
  "elevated",
]);
const VALID_ICON_STYLES = new Set<IconStyle>([
  "thin-stroke",
  "regular-stroke",
  "solid",
  "duotone",
]);
const VALID_VISUAL_MEDIUMS = new Set<VisualMedium>([
  "editorial-photo",
  "custom-illustration",
  "3d-render",
  "minimal-abstract",
]);

export function parseBriefAiResponse(
  raw: string,
): AiSectionParseOutcome<BriefAiPayload> {
  const json = extractJsonFromAiResponse(raw);
  if (!json) {
    return {
      ok: false,
      error: "No se encontró un bloque JSON válido en el texto pegado.",
    };
  }

  const data: BriefAiPayload = {};
  let count = 0;

  const stringFields: Array<keyof Omit<BriefAiPayload, "roles">> = [
    "vision",
    "targetAudience",
    "valueProposition",
    "differentiators",
    "constraints",
  ];
  for (const field of stringFields) {
    const val = asNonEmptyString(json[field]);
    if (val) {
      data[field] = val;
      count += 1;
    }
  }

  if (Array.isArray(json.roles)) {
    const roles = json.roles
      .map((item) => {
        if (!item || typeof item !== "object" || Array.isArray(item)) {
          return null;
        }
        const record = item as Record<string, unknown>;
        const name = asNonEmptyString(record.name);
        if (!name) {
          return null;
        }
        return {
          name,
          description: asNonEmptyString(record.description) ?? "",
        };
      })
      .filter((item): item is { name: string; description: string } => item !== null);
    if (roles.length > 0) {
      data.roles = roles;
      count += 1;
    }
  }

  if (count === 0) {
    return {
      ok: false,
      error: "El JSON no contiene campos reconocidos para la sección de Brief.",
    };
  }

  return { ok: true, data, appliedCount: count };
}

export function parsePersonalityAiResponse(
  raw: string,
): AiSectionParseOutcome<PersonalityAiPayload> {
  const json = extractJsonFromAiResponse(raw);
  if (!json) {
    return {
      ok: false,
      error: "No se encontró un bloque JSON válido en el texto pegado.",
    };
  }

  const personalitySource =
    json.personality && typeof json.personality === "object" && !Array.isArray(json.personality)
      ? (json.personality as Record<string, unknown>)
      : json;
  const microcopySource =
    json.microcopy && typeof json.microcopy === "object" && !Array.isArray(json.microcopy)
      ? (json.microcopy as Record<string, unknown>)
      : json;

  const personality: Partial<BrandPersonality> = {};
  const microcopy: Partial<MicrocopyBank> = {};
  let count = 0;

  const sliderKeys = [
    "formalCasual",
    "luxuryAccessible",
    "editorialUtilitarian",
    "calmEnergetic",
  ] as const;
  for (const key of sliderKeys) {
    const num = asClampedNumber(personalitySource[key], 0, 100);
    if (num !== undefined) {
      personality[key] = num;
      count += 1;
    }
  }

  const archetype = asNonEmptyString(personalitySource.archetype);
  if (archetype) {
    personality.archetype = archetype;
    count += 1;
  }
  const voiceTone = asNonEmptyString(personalitySource.voiceTone);
  if (voiceTone) {
    personality.voiceTone = voiceTone;
    count += 1;
  }
  const doList = asStringArray(personalitySource.doList);
  if (doList) {
    personality.doList = doList;
    count += 1;
  }
  const dontList = asStringArray(personalitySource.dontList);
  if (dontList) {
    personality.dontList = dontList;
    count += 1;
  }

  const microcopyKeys: Array<keyof MicrocopyBank> = [
    "primaryCta",
    "secondaryCta",
    "loadingState",
    "emptyState",
    "waitingState",
    "cancellationPrompt",
    "errorGeneric",
    "successToast",
  ];
  for (const key of microcopyKeys) {
    const val = asNonEmptyString(microcopySource[key]);
    if (val) {
      microcopy[key] = val;
      count += 1;
    }
  }

  if (count === 0) {
    return {
      ok: false,
      error: "El JSON no contiene campos reconocidos de Personalidad o Microcopy.",
    };
  }

  return {
    ok: true,
    data: {
      personality: Object.keys(personality).length > 0 ? personality : undefined,
      microcopy: Object.keys(microcopy).length > 0 ? microcopy : undefined,
    },
    appliedCount: count,
  };
}

export function parseLogoAiResponse(
  raw: string,
): AiSectionParseOutcome<Partial<LogoSystem>> {
  const json = extractJsonFromAiResponse(raw);
  if (!json) {
    return {
      ok: false,
      error: "No se encontró un bloque JSON válido en el texto pegado.",
    };
  }

  const data: Partial<LogoSystem> = {};
  let count = 0;

  const fields = [
    "primaryLabel",
    "isotypeLabel",
    "clearSpaceRule",
    "monochromeRule",
    "avoidRules",
  ] as const;
  for (const field of fields) {
    const val = asNonEmptyString(json[field]);
    if (val) {
      data[field] = val;
      count += 1;
    }
  }

  const minSizePx = asClampedNumber(json.minSizePx, 12, 128);
  if (minSizePx !== undefined) {
    data.minSizePx = minSizePx;
    count += 1;
  }

  if (count === 0) {
    return {
      ok: false,
      error: "El JSON no contiene campos reconocidos para Logotipo.",
    };
  }

  return { ok: true, data, appliedCount: count };
}

export interface ColorsAiPayload {
  defaultTheme?: ThemeMode;
  light?: Partial<ColorPalette>;
  dark?: Partial<ColorPalette>;
}

export function parseColorsAiResponse(
  raw: string,
): AiSectionParseOutcome<ColorsAiPayload> {
  const json = extractJsonFromAiResponse(raw);
  if (!json) {
    return {
      ok: false,
      error: "No se encontró un bloque JSON válido en el texto pegado.",
    };
  }

  const data: ColorsAiPayload = {};
  let count = 0;

  if (typeof json.defaultTheme === "string" && VALID_THEME_MODES.has(json.defaultTheme as ThemeMode)) {
    data.defaultTheme = json.defaultTheme as ThemeMode;
    count += 1;
  }

  const lightPatch = parsePalettePatch(json.light);
  if (Object.keys(lightPatch).length > 0) {
    data.light = lightPatch;
    count += Object.keys(lightPatch).length;
  }

  const darkPatch = parsePalettePatch(json.dark);
  if (Object.keys(darkPatch).length > 0) {
    data.dark = darkPatch;
    count += Object.keys(darkPatch).length;
  }

  if (count === 0) {
    return {
      ok: false,
      error:
        "No se encontraron colores HEX válidos (#RRGGBB) en el JSON pegado.",
    };
  }

  return { ok: true, data, appliedCount: count };
}

export function parseTypographyAiResponse(
  raw: string,
): AiSectionParseOutcome<Partial<TypographySystem>> {
  const json = extractJsonFromAiResponse(raw);
  if (!json) {
    return {
      ok: false,
      error: "No se encontró un bloque JSON válido en el texto pegado.",
    };
  }

  const data: Partial<TypographySystem> = {};
  let count = 0;

  for (const field of ["headingFont", "bodyFont", "monoFont", "notes"] as const) {
    const val = asNonEmptyString(json[field]);
    if (val) {
      data[field] = val;
      count += 1;
    }
  }

  const baseSizePx = asClampedNumber(json.baseSizePx, 12, 24);
  if (baseSizePx !== undefined) {
    data.baseSizePx = baseSizePx;
    count += 1;
  }

  const scaleRatio = asClampedNumber(json.scaleRatio, 1.05, 1.6, false);
  if (scaleRatio !== undefined) {
    data.scaleRatio = Number(scaleRatio.toFixed(3));
    count += 1;
  }

  const headingWeight = asClampedNumber(json.headingWeight, 400, 900);
  if (headingWeight !== undefined) {
    data.headingWeight = Math.round(headingWeight / 100) * 100;
    count += 1;
  }

  const bodyLineHeight = asClampedNumber(json.bodyLineHeight, 1.1, 2.2, false);
  if (bodyLineHeight !== undefined) {
    data.bodyLineHeight = Number(bodyLineHeight.toFixed(2));
    count += 1;
  }

  if (typeof json.useTabularNums === "boolean") {
    data.useTabularNums = json.useTabularNums;
    count += 1;
  }

  if (count === 0) {
    return {
      ok: false,
      error: "El JSON no contiene campos reconocidos para Tipografía.",
    };
  }

  return { ok: true, data, appliedCount: count };
}

export function parseSurfacesAiResponse(
  raw: string,
): AiSectionParseOutcome<Partial<SurfaceSystem>> {
  const json = extractJsonFromAiResponse(raw);
  if (!json) {
    return {
      ok: false,
      error: "No se encontró un bloque JSON válido en el texto pegado.",
    };
  }

  const data: Partial<SurfaceSystem> = {};
  let count = 0;

  const radiusFields = [
    ["borderRadiusSm", 0, 24],
    ["borderRadiusMd", 0, 32],
    ["borderRadiusLg", 0, 40],
    ["borderRadiusSheet", 0, 48],
    ["blurIntensityPx", 0, 40],
  ] as const;

  for (const [field, min, max] of radiusFields) {
    const val = asClampedNumber(json[field], min, max);
    if (val !== undefined) {
      data[field] = val;
      count += 1;
    }
  }

  if (
    typeof json.elevationStyle === "string" &&
    VALID_ELEVATIONS.has(json.elevationStyle as ElevationStyle)
  ) {
    data.elevationStyle = json.elevationStyle as ElevationStyle;
    count += 1;
  }

  if (typeof json.useGlassBlur === "boolean") {
    data.useGlassBlur = json.useGlassBlur;
    count += 1;
  }

  const notes = asNonEmptyString(json.notes);
  if (notes) {
    data.notes = notes;
    count += 1;
  }

  if (count === 0) {
    return {
      ok: false,
      error: "El JSON no contiene campos reconocidos para Superficies.",
    };
  }

  return { ok: true, data, appliedCount: count };
}

export function parseIconographyAiResponse(
  raw: string,
): AiSectionParseOutcome<Partial<IconographySystem>> {
  const json = extractJsonFromAiResponse(raw);
  if (!json) {
    return {
      ok: false,
      error: "No se encontró un bloque JSON válido en el texto pegado.",
    };
  }

  const data: Partial<IconographySystem> = {};
  let count = 0;

  if (
    typeof json.style === "string" &&
    VALID_ICON_STYLES.has(json.style as IconStyle)
  ) {
    data.style = json.style as IconStyle;
    count += 1;
  }

  const strokeWidthPx = asClampedNumber(json.strokeWidthPx, 1, 3, false);
  if (strokeWidthPx !== undefined) {
    data.strokeWidthPx = Number(strokeWidthPx.toFixed(2));
    count += 1;
  }

  if (
    typeof json.visualMedium === "string" &&
    VALID_VISUAL_MEDIUMS.has(json.visualMedium as VisualMedium)
  ) {
    data.visualMedium = json.visualMedium as VisualMedium;
    count += 1;
  }

  const mapStyleNotes = asNonEmptyString(json.mapStyleNotes);
  if (mapStyleNotes) {
    data.mapStyleNotes = mapStyleNotes;
    count += 1;
  }

  const imageryGuidelines = asNonEmptyString(json.imageryGuidelines);
  if (imageryGuidelines) {
    data.imageryGuidelines = imageryGuidelines;
    count += 1;
  }

  if (count === 0) {
    return {
      ok: false,
      error: "El JSON no contiene campos reconocidos para Iconografía.",
    };
  }

  return { ok: true, data, appliedCount: count };
}

export function parseUxPatternsAiResponse(
  raw: string,
): AiSectionParseOutcome<Partial<UxPatterns>> {
  const json = extractJsonFromAiResponse(raw);
  if (!json) {
    return {
      ok: false,
      error: "No se encontró un bloque JSON válido en el texto pegado.",
    };
  }

  const data: Partial<UxPatterns> = {};
  let count = 0;

  const keys: Array<keyof UxPatterns> = [
    "navigationPattern",
    "overlayRules",
    "loadingPattern",
    "emptyStateRules",
    "errorRecoveryRules",
    "feedbackAndHaptics",
    "chatAndCommsRules",
    "mapsAndLiveStateRules",
  ];
  for (const key of keys) {
    const val = asNonEmptyString(json[key]);
    if (val) {
      data[key] = val;
      count += 1;
    }
  }

  if (count === 0) {
    return {
      ok: false,
      error: "El JSON no contiene campos reconocidos para Patrones UX.",
    };
  }

  return { ok: true, data, appliedCount: count };
}

export function parseWebSpecAiResponse(
  raw: string,
): AiSectionParseOutcome<Partial<WebPlatformSpec>> {
  const json = extractJsonFromAiResponse(raw);
  if (!json) {
    return {
      ok: false,
      error: "No se encontró un bloque JSON válido en el texto pegado.",
    };
  }

  const data: Partial<WebPlatformSpec> = {};
  let count = 0;

  const keys: Array<keyof WebPlatformSpec> = [
    "breakpoints",
    "gridSystem",
    "hoverCursorRules",
    "browserSupport",
  ];
  for (const key of keys) {
    const val = asNonEmptyString(json[key]);
    if (val) {
      data[key] = val;
      count += 1;
    }
  }

  if (count === 0) {
    return {
      ok: false,
      error: "El JSON no contiene campos reconocidos para Plataforma Web.",
    };
  }

  return { ok: true, data, appliedCount: count };
}

export function parseMobileSpecAiResponse(
  raw: string,
): AiSectionParseOutcome<Partial<MobilePlatformSpec>> {
  const json = extractJsonFromAiResponse(raw);
  if (!json) {
    return {
      ok: false,
      error: "No se encontró un bloque JSON válido en el texto pegado.",
    };
  }

  const data: Partial<MobilePlatformSpec> = {};
  let count = 0;

  const stringKeys = [
    "osGuidelines",
    "safeAreaRules",
    "thumbZoneNotes",
    "nativeGestures",
  ] as const;
  for (const key of stringKeys) {
    const val = asNonEmptyString(json[key]);
    if (val) {
      data[key] = val;
      count += 1;
    }
  }

  const minTouchTargetPx = asClampedNumber(json.minTouchTargetPx, 36, 72);
  if (minTouchTargetPx !== undefined) {
    data.minTouchTargetPx = minTouchTargetPx;
    count += 1;
  }

  if (count === 0) {
    return {
      ok: false,
      error: "El JSON no contiene campos reconocidos para Plataforma Móvil.",
    };
  }

  return { ok: true, data, appliedCount: count };
}

export function parseFlowScreensAiResponse(
  raw: string,
): AiSectionParseOutcome<FlowScreensAiPayload> {
  const json = extractJsonFromAiResponse(raw);
  if (!json || !Array.isArray(json.screens)) {
    return {
      ok: false,
      error:
        'El JSON debe incluir una lista "screens" con al menos una pantalla válida.',
    };
  }

  const screens = json.screens
    .map((item) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        return null;
      }
      const record = item as Record<string, unknown>;
      const name = asNonEmptyString(record.name);
      if (!name) {
        return null;
      }
      return {
        name,
        purpose: asNonEmptyString(record.purpose) ?? "",
        keyElements: asStringArray(record.keyElements) ?? [],
        states: asStringArray(record.states) ?? ["Carga", "Vacío", "Error", "Éxito"],
      };
    })
    .filter(
      (
        item,
      ): item is Pick<ScreenSpec, "name" | "purpose" | "keyElements" | "states"> =>
        item !== null,
    );

  if (screens.length === 0) {
    return {
      ok: false,
      error: "No se encontraron pantallas con nombre válido en el JSON.",
    };
  }

  return {
    ok: true,
    data: { screens },
    appliedCount: screens.length,
  };
}

export function mergeColorsFromAi(
  current: ColorSystem,
  payload: ColorsAiPayload,
): ColorSystem {
  return {
    defaultTheme: payload.defaultTheme ?? current.defaultTheme,
    light: { ...current.light, ...(payload.light ?? {}) },
    dark: { ...current.dark, ...(payload.dark ?? {}) },
  };
}

export function mergeBriefFromAi(
  current: ProjectBrief,
  payload: BriefAiPayload,
  createId: (prefix: string) => string,
): ProjectBrief {
  const existingRoleNames = new Set(
    current.roles.map((r) => r.name.trim().toLowerCase()),
  );
  const appendedRoles = (payload.roles ?? [])
    .filter((r) => !existingRoleNames.has(r.name.trim().toLowerCase()))
    .map((r) => ({
      id: createId("role"),
      name: r.name,
      description: r.description,
    }));

  return {
    ...current,
    vision: payload.vision ?? current.vision,
    targetAudience: payload.targetAudience ?? current.targetAudience,
    valueProposition: payload.valueProposition ?? current.valueProposition,
    differentiators: payload.differentiators ?? current.differentiators,
    constraints: payload.constraints ?? current.constraints,
    roles: [...current.roles, ...appendedRoles],
  };
}
