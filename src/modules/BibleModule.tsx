import {
  BookOpen,
  Bookmark,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FileJson,
  FileText,
  GitBranch,
  Globe,
  Layers,
  Palette,
  Pencil,
  Printer,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Type,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { LiveBrandPreview } from "../components/LiveBrandPreview.tsx";
import {
  ProgressBar,
  ScopeBadge,
} from "../components/ui/StudioPrimitives.tsx";
import { TEMPLATE_METADATA } from "../data/templates.ts";
import type {
  ColorPalette,
  DesignProject,
  ElevationStyle,
  IconStyle,
  ModuleId,
  RoleFlow,
  ScreenStatus,
  ThemeMode,
  UxPatterns,
  VisualMedium,
} from "../types/design.ts";
import { getOverallCompletion } from "../utils/completion.ts";
import { evaluateContrast } from "../utils/contrast.ts";
import type { ContrastGrade } from "../utils/contrast.ts";
import {
  exportProjectToCssTokens,
  exportProjectToJson,
  exportProjectToMarkdown,
} from "../utils/exporters.ts";

export interface BibleModuleProps {
  project: DesignProject;
  onNavigate: (module: ModuleId) => void;
}

type BibleViewMode = "document" | "code";
type ExportFormat = "markdown" | "css" | "json";

const MODULE_LABELS: Record<ModuleId, string> = {
  brief: "Brief y Alcance",
  brand: "Identidad y Arte",
  ux: "Patrones UX",
  flows: "Flujos y Pantallas",
  references: "Referencias",
  bible: "Design Bible",
};

const THEME_MODE_LABELS: Record<ThemeMode, string> = {
  light: "Modo claro",
  dark: "Modo oscuro",
  system: "Según el sistema",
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

const SCREEN_STATUS_META: Record<
  ScreenStatus,
  { label: string; badgeClasses: string }
> = {
  pending: {
    label: "Pendiente",
    badgeClasses:
      "border-amber-400/35 bg-amber-400/10 text-amber-300 print:border-amber-600/40 print:bg-amber-50 print:text-amber-800",
  },
  defined: {
    label: "Definida",
    badgeClasses:
      "border-sky-400/35 bg-sky-400/10 text-sky-300 print:border-sky-600/40 print:bg-sky-50 print:text-sky-800",
  },
  validated: {
    label: "Validada",
    badgeClasses:
      "border-emerald-400/35 bg-emerald-400/10 text-emerald-300 print:border-emerald-600/40 print:bg-emerald-50 print:text-emerald-800",
  },
};

const PALETTE_SWATCH_LABELS: ReadonlyArray<{
  key: keyof ColorPalette;
  label: string;
}> = [
  { key: "primary", label: "Primario" },
  { key: "primaryForeground", label: "Texto primario CTA" },
  { key: "secondary", label: "Secundario" },
  { key: "accent", label: "Acento" },
  { key: "background", label: "Fondo base" },
  { key: "surface", label: "Superficie" },
  { key: "surfaceElevated", label: "Superficie elevada" },
  { key: "border", label: "Borde" },
  { key: "textPrimary", label: "Texto principal" },
  { key: "textSecondary", label: "Texto secundario" },
  { key: "success", label: "Éxito" },
  { key: "warning", label: "Advertencia" },
  { key: "error", label: "Error" },
  { key: "info", label: "Información" },
];

const UX_PATTERN_LABELS: ReadonlyArray<{
  key: keyof UxPatterns;
  label: string;
}> = [
  { key: "navigationPattern", label: "Patrón de navegación" },
  { key: "overlayRules", label: "Overlays, modales y hojas" },
  { key: "loadingPattern", label: "Estados de carga" },
  { key: "emptyStateRules", label: "Estados vacíos" },
  { key: "errorRecoveryRules", label: "Recuperación ante errores" },
  { key: "feedbackAndHaptics", label: "Retroalimentación y háptica" },
  { key: "chatAndCommsRules", label: "Chat y notificaciones" },
  { key: "mapsAndLiveStateRules", label: "Mapas y estado en vivo" },
];

function slugifyFileName(name: string): string {
  const normalized = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return normalized || "design-system";
}

function formatUpdatedDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  try {
    return new Intl.DateTimeFormat("es", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(parsed);
  } catch {
    return parsed.toLocaleDateString();
  }
}

function getContrastBadgeClasses(grade: ContrastGrade): string {
  switch (grade) {
    case "AAA":
      return "border-emerald-400/40 bg-emerald-400/15 text-emerald-300 print:border-emerald-700/40 print:bg-emerald-50 print:text-emerald-800";
    case "AA":
      return "border-sky-400/40 bg-sky-400/15 text-sky-300 print:border-sky-700/40 print:bg-sky-50 print:text-sky-800";
    case "AA Large":
      return "border-amber-400/40 bg-amber-400/15 text-amber-300 print:border-amber-700/40 print:bg-amber-50 print:text-amber-800";
    case "Fail":
      return "border-rose-400/40 bg-rose-400/15 text-rose-300 print:border-rose-700/40 print:bg-rose-50 print:text-rose-800";
  }
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function triggerFileDownload(
  content: string,
  fileName: string,
  mimeType: string,
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

interface BibleSectionHeaderProps {
  number: string;
  title: string;
  subtitle: string;
  icon: typeof BookOpen;
  editTarget: ModuleId;
  onNavigate: (module: ModuleId) => void;
}

function BibleSectionHeader({
  number,
  title,
  subtitle,
  icon: Icon,
  editTarget,
  onNavigate,
}: BibleSectionHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3 pb-1">
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-white/[0.12] bg-white/[0.04] text-zinc-200 print:border-slate-300 print:bg-slate-100 print:text-slate-700">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold text-zinc-400 print:text-slate-500">
              {number}
            </span>
            <h2 className="text-lg font-semibold tracking-tight text-zinc-100 print:text-slate-900">
              {title}
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-zinc-400 print:text-slate-600">
            {subtitle}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onNavigate(editTarget)}
        className="no-print print:hidden liquid-glass-btn inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1.5 text-xs font-medium"
      >
        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Editar</span>
      </button>
    </div>
  );
}

interface PaletteSpecimenProps {
  title: string;
  palette: ColorPalette;
}

function PaletteSpecimen({ title, palette }: PaletteSpecimenProps) {
  const contrastPairs: ReadonlyArray<{
    label: string;
    fg: string;
    bg: string;
  }> = [
    {
      label: "Texto principal / Fondo",
      fg: palette.textPrimary,
      bg: palette.background,
    },
    {
      label: "Texto secundario / Fondo",
      fg: palette.textSecondary,
      bg: palette.background,
    },
    {
      label: "Texto principal / Superficie",
      fg: palette.textPrimary,
      bg: palette.surface,
    },
    {
      label: "CTA Texto / Primario",
      fg: palette.primaryForeground,
      bg: palette.primary,
    },
    {
      label: "Acento / Superficie",
      fg: palette.accent,
      bg: palette.surface,
    },
  ];

  return (
    <div className="print-avoid-break rounded-[6px] border border-white/[0.08] bg-white/[0.02] p-4 print:border-slate-200 print:bg-slate-50/50">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-zinc-100 print:text-slate-900">
          {title}
        </h4>
        <span className="font-mono text-[11px] text-zinc-400 print:text-slate-500">
          14 tokens
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7">
        {PALETTE_SWATCH_LABELS.map(({ key, label }) => {
          const hex = palette[key];
          return (
            <div
              key={key}
              className="overflow-hidden rounded-[4px] border border-white/[0.10] bg-white/[0.03] print:border-slate-200 print:bg-white"
            >
              <div
                className="h-10 w-full border-b border-white/[0.08] print:border-slate-200"
                style={{ backgroundColor: hex }}
              />
              <div className="p-2">
                <div className="truncate text-[11px] font-medium text-zinc-200 print:text-slate-800">
                  {label}
                </div>
                <div className="font-mono text-[10px] uppercase text-zinc-400 print:text-slate-500">
                  {hex}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 border-t border-white/[0.08] pt-3 print:border-slate-200">
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 print:text-slate-600">
          <ShieldCheck
            className="h-3.5 w-3.5 text-zinc-300 print:text-slate-600"
            aria-hidden="true"
          />
          <span>Resumen de contraste WCAG 2.1</span>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {contrastPairs.map((pair) => {
            const evaluation = evaluateContrast(pair.fg, pair.bg);
            return (
              <div
                key={pair.label}
                className="flex items-center justify-between gap-2 rounded-[4px] border border-white/[0.08] bg-white/[0.02] px-2.5 py-2 print:border-slate-200 print:bg-white"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] border border-white/10 text-[10px] font-bold"
                    style={{ backgroundColor: pair.bg, color: pair.fg }}
                    aria-hidden="true"
                  >
                    Aa
                  </span>
                  <span className="truncate text-xs text-zinc-300 print:text-slate-700">
                    {pair.label}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="font-mono text-[11px] tabular-nums text-zinc-400 print:text-slate-600">
                    {evaluation.ratio.toFixed(2)}:1
                  </span>
                  <span
                    className={`rounded-[3px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${getContrastBadgeClasses(evaluation.grade)}`}
                  >
                    {evaluation.grade}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function BibleModule({ project, onNavigate }: BibleModuleProps) {
  const [viewMode, setViewMode] = useState<BibleViewMode>("document");
  const [codeFormat, setCodeFormat] = useState<ExportFormat>("markdown");
  const [copiedAction, setCopiedAction] = useState<"bar-md" | "code" | null>(
    null,
  );
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const overallCompletion = useMemo(
    () => getOverallCompletion(project),
    [project],
  );

  const templateMeta = useMemo(
    () => TEMPLATE_METADATA.find((item) => item.id === project.templateId),
    [project.templateId],
  );

  const markdownContent = useMemo(
    () => exportProjectToMarkdown(project),
    [project],
  );
  const cssContent = useMemo(
    () => exportProjectToCssTokens(project),
    [project],
  );
  const jsonContent = useMemo(
    () => exportProjectToJson(project),
    [project],
  );

  const activeCodeOutput = useMemo(() => {
    switch (codeFormat) {
      case "markdown":
        return {
          label: "Markdown (IA-Ready)",
          extension: "md",
          mimeType: "text/markdown;charset=utf-8",
          content: markdownContent,
        };
      case "css":
        return {
          label: "CSS Tokens",
          extension: "css",
          mimeType: "text/css;charset=utf-8",
          content: cssContent,
        };
      case "json":
        return {
          label: "Backup JSON",
          extension: "json",
          mimeType: "application/json;charset=utf-8",
          content: jsonContent,
        };
    }
  }, [codeFormat, markdownContent, cssContent, jsonContent]);

  const fileSlug = useMemo(() => slugifyFileName(project.name), [project.name]);

  const handleCopy = async (content: string, source: "bar-md" | "code") => {
    const ok = await copyTextToClipboard(content);
    if (!ok) {
      return;
    }
    setCopiedAction(source);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedAction(null);
      copyTimerRef.current = null;
    }, 2200);
  };

  const handleDownloadMarkdown = () => {
    triggerFileDownload(
      markdownContent,
      `${fileSlug}-design-bible.md`,
      "text/markdown;charset=utf-8",
    );
  };

  const handleDownloadCss = () => {
    triggerFileDownload(
      cssContent,
      `${fileSlug}-tokens.css`,
      "text/css;charset=utf-8",
    );
  };

  const handleDownloadJson = () => {
    triggerFileDownload(
      jsonContent,
      `${fileSlug}-backup.json`,
      "application/json;charset=utf-8",
    );
  };

  const handlePrint = () => {
    if (viewMode !== "document") {
      setViewMode("document");
      window.setTimeout(() => window.print(), 120);
      return;
    }
    window.print();
  };

  const nonEmptyUxPatterns = useMemo(
    () =>
      UX_PATTERN_LABELS.map((item) => ({
        label: item.label,
        value: project.uxPatterns[item.key].trim(),
      })).filter((item) => item.value.length > 0),
    [project.uxPatterns],
  );

  const flowsByRole = useMemo(() => {
    const grouped = new Map<string, { roleName: string; flows: RoleFlow[] }>();
    for (const flow of project.flows) {
      const key = flow.roleId || flow.roleName.trim().toLowerCase() || "general";
      const existing = grouped.get(key);
      if (existing) {
        existing.flows.push(flow);
      } else {
        grouped.set(key, {
          roleName: flow.roleName || "Rol general",
          flows: [flow],
        });
      }
    }
    return Array.from(grouped.values());
  }, [project.flows]);

  const typeScaleSteps = useMemo(() => {
    const base =
      project.brand.typography.baseSizePx > 0
        ? project.brand.typography.baseSizePx
        : 16;
    const ratio =
      project.brand.typography.scaleRatio > 1
        ? project.brand.typography.scaleRatio
        : 1.25;
    return [
      { step: "3xl", px: base * ratio ** 4, sample: "Titular de portada" },
      { step: "2xl", px: base * ratio ** 3, sample: "Encabezado de sección" },
      { step: "xl", px: base * ratio ** 2, sample: "Subtítulo editorial" },
      { step: "lg", px: base * ratio, sample: "Destacado de tarjeta" },
      { step: "base", px: base, sample: "Texto de cuerpo legible y equilibrado." },
      { step: "sm", px: base / ratio, sample: "Etiqueta auxiliar y metadatos" },
    ];
  }, [
    project.brand.typography.baseSizePx,
    project.brand.typography.scaleRatio,
  ]);

  const personalityAxes = [
    {
      left: "Formal",
      right: "Casual",
      value: project.brand.personality.formalCasual,
    },
    {
      left: "Lujo",
      right: "Accesible",
      value: project.brand.personality.luxuryAccessible,
    },
    {
      left: "Editorial",
      right: "Utilitario",
      value: project.brand.personality.editorialUtilitarian,
    },
    {
      left: "Sereno",
      right: "Enérgico",
      value: project.brand.personality.calmEnergetic,
    },
  ];

  const microcopyEntries: ReadonlyArray<{ label: string; value: string }> = [
    { label: "CTA principal", value: project.brand.microcopy.primaryCta },
    { label: "CTA secundario", value: project.brand.microcopy.secondaryCta },
    { label: "Estado de carga", value: project.brand.microcopy.loadingState },
    { label: "Estado vacío", value: project.brand.microcopy.emptyState },
    { label: "Estado de espera", value: project.brand.microcopy.waitingState },
    {
      label: "Confirmación de cancelación",
      value: project.brand.microcopy.cancellationPrompt,
    },
    { label: "Error genérico", value: project.brand.microcopy.errorGeneric },
    { label: "Aviso de éxito", value: project.brand.microcopy.successToast },
  ];

  const hasWebScope = project.scopes.includes("web");
  const hasAppScope = project.scopes.includes("app");

  return (
    <div className="space-y-6">
      {/* Floating Liquid Glass Export Action Bar (Hidden in Print) */}
      <div className="no-print print:hidden liquid-glass rounded-[6px] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Segmented View Toggle */}
          <div
            className="inline-flex shrink-0 rounded-[4px] border border-white/[0.10] bg-black/30 p-0.5"
            role="tablist"
            aria-label="Modo de visualización de la Design Bible"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "document"}
              onClick={() => setViewMode("document")}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-[3px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === "document"
                  ? "border-white/30 bg-white/[0.12] text-white"
                  : "border-transparent text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Vista Documento Visual</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "code"}
              onClick={() => setViewMode("code")}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-[3px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === "code"
                  ? "border-white/30 bg-white/[0.12] text-white"
                  : "border-transparent text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Code2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Vista Código Exportable</span>
            </button>
          </div>

          {/* 1-Click Export Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopy(markdownContent, "bar-md")}
              className={
                copiedAction === "bar-md"
                  ? "inline-flex items-center gap-1.5 whitespace-nowrap rounded-[4px] border border-emerald-400/45 bg-emerald-400/15 px-3 py-1.5 text-xs font-medium text-emerald-200 transition-colors"
                  : "liquid-glass-btn-primary inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-medium"
              }
            >
              {copiedAction === "bar-md" ? (
                <>
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Copiar Markdown (IA-Ready)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="liquid-glass-btn inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-medium"
            >
              <Download
                className="h-3.5 w-3.5 shrink-0 text-zinc-400"
                aria-hidden="true"
              />
              <span>Descargar .md</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCss}
              className="liquid-glass-btn inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-medium"
            >
              <FileCode2
                className="h-3.5 w-3.5 shrink-0 text-sky-400"
                aria-hidden="true"
              />
              <span>CSS Tokens (.css)</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadJson}
              className="liquid-glass-btn inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-medium"
            >
              <FileJson
                className="h-3.5 w-3.5 shrink-0 text-amber-400"
                aria-hidden="true"
              />
              <span>Backup .json</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="liquid-glass-btn inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-medium"
            >
              <Printer
                className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                aria-hidden="true"
              />
              <span>Imprimir / Guardar PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Exportable Code Preview Mode */}
      {viewMode === "code" ? (
        <div className="no-print print:hidden liquid-glass rounded-[6px] p-4 sm:p-5">
          <div className="mb-4 flex flex-col gap-3 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "markdown", label: "Markdown (.md)", icon: FileText },
                  { id: "css", label: "CSS Tokens (.css)", icon: FileCode2 },
                  { id: "json", label: "Backup JSON (.json)", icon: FileJson },
                ] as const
              ).map((tab) => {
                const TabIcon = tab.icon;
                const isActive = codeFormat === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCodeFormat(tab.id)}
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? "border-white/35 bg-white/[0.10] text-white"
                        : "border-white/[0.10] bg-white/[0.03] text-zinc-400 hover:border-white/[0.20] hover:text-zinc-200"
                    }`}
                  >
                    <TabIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] tabular-nums text-zinc-500">
                {activeCodeOutput.content.split("\n").length} líneas
              </span>
              <button
                type="button"
                onClick={() => handleCopy(activeCodeOutput.content, "code")}
                className={
                  copiedAction === "code"
                    ? "inline-flex items-center gap-1.5 whitespace-nowrap rounded-[4px] border border-emerald-400/45 bg-emerald-400/15 px-3 py-1.5 text-xs font-medium text-emerald-200 transition-colors"
                    : "liquid-glass-btn inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-medium"
                }
              >
                {copiedAction === "code" ? (
                  <>
                    <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Copiar {activeCodeOutput.label}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() =>
                  triggerFileDownload(
                    activeCodeOutput.content,
                    `${fileSlug}.${activeCodeOutput.extension}`,
                    activeCodeOutput.mimeType,
                  )
                }
                className="liquid-glass-btn-primary inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-medium"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Descargar</span>
              </button>
            </div>
          </div>

          <pre className="max-h-[68vh] overflow-auto rounded-[4px] border border-white/[0.08] bg-black/45 p-4 font-mono text-xs leading-relaxed text-zinc-200">
            <code>{activeCodeOutput.content}</code>
          </pre>
        </div>
      ) : (
        /* Visual Document Mode (Print-friendly executive specification) */
        <article className="space-y-2 print:space-y-5">
          {/* Executive Cover Header (Liquid Glass Visual Stage) */}
          <header className="print-surface liquid-glass rounded-[6px] p-6 sm:p-8 print:rounded-none print:border print:border-slate-200 print:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-white/[0.18] bg-white/[0.08] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-zinc-100 print:border-slate-300 print:bg-slate-100 print:text-slate-700">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    <span>Design Bible</span>
                  </span>
                  <span className="inline-flex items-center rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-zinc-300 print:border-slate-300 print:bg-white print:text-slate-700">
                    Plantilla: {templateMeta?.title ?? project.templateId}
                  </span>
                  {project.scopes.map((scope) => (
                    <ScopeBadge key={scope} scope={scope} size="sm" />
                  ))}
                </div>

                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl print:text-slate-950">
                    {project.name}
                  </h1>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-zinc-300 print:text-slate-700">
                    {project.tagline || "Especificación viva del sistema de diseño."}
                  </p>
                </div>
              </div>

              <div className="w-full shrink-0 rounded-[4px] border border-white/[0.10] bg-white/[0.03] p-4 sm:w-56 print:w-52 print:border-slate-200 print:bg-slate-50">
                <div className="flex items-center justify-between text-xs text-zinc-400 print:text-slate-600">
                  <span>Completitud global</span>
                  <span className="font-mono font-semibold tabular-nums text-zinc-100 print:text-slate-900">
                    {overallCompletion}%
                  </span>
                </div>
                <ProgressBar value={overallCompletion} size="sm" className="mt-2" />
                <div className="mt-3 border-t border-white/[0.08] pt-2.5 text-[11px] text-zinc-400 print:border-slate-200 print:text-slate-600">
                  Actualizado: {formatUpdatedDate(project.updatedAt)}
                </div>
              </div>
            </div>
          </header>

          {/* Vista Previa Aplicada (Web y Mobile según alcances) */}
          <div className="pt-4">
            <LiveBrandPreview project={project} />
          </div>

          {/* 1. Brief y Estrategia */}
          <section className="print-surface border-b border-white/[0.08] py-8 print:border-b print:border-slate-200 print:py-5">
            <BibleSectionHeader
              number="01"
              title="Brief y Estrategia"
              subtitle="Fundamento del producto, propuesta de valor, objetivo WCAG y perfiles de usuario."
              icon={FileText}
              editTarget="brief"
              onNavigate={onNavigate}
            />

            <div className="grid gap-x-8 gap-y-5 md:grid-cols-2">
              <div className="border-t border-white/[0.08] pt-3.5 print:border-slate-200">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 print:text-slate-600">
                  Visión del producto
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-200 print:text-slate-800">
                  {project.brief.vision || "Por definir."}
                </p>
              </div>

              <div className="border-t border-white/[0.08] pt-3.5 print:border-slate-200">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 print:text-slate-600">
                  Propuesta de valor
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-200 print:text-slate-800">
                  {project.brief.valueProposition || "Por definir."}
                </p>
              </div>

              <div className="border-t border-white/[0.08] pt-3.5 print:border-slate-200">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 print:text-slate-600">
                  Público objetivo
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-200 print:text-slate-800">
                  {project.brief.targetAudience || "Por definir."}
                </p>
              </div>

              <div className="border-t border-white/[0.08] pt-3.5 print:border-slate-200">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 print:text-slate-600">
                  Diferenciadores clave
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-200 print:text-slate-800">
                  {project.brief.differentiators || "Por definir."}
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-x-8 gap-y-5 md:grid-cols-3">
              <div className="border-t border-white/[0.08] pt-3.5 md:col-span-2 print:border-slate-200">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 print:text-slate-600">
                  Restricciones técnicas y operativas
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-200 print:text-slate-800">
                  {project.brief.constraints || "Sin restricciones documentadas."}
                </p>
              </div>

              <div className="border-t border-white/[0.08] pt-3.5 print:border-slate-200">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 print:text-slate-600">
                  Objetivo de accesibilidad
                </h3>
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-emerald-400/35 bg-emerald-400/10 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-300 print:border-emerald-700/40 print:bg-emerald-50 print:text-emerald-800">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>WCAG {project.brief.accessibilityTarget}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-white/[0.08] pt-5 print:border-slate-200">
              <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 print:text-slate-600">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Roles de usuario ({project.brief.roles.length})</span>
              </div>
              {project.brief.roles.length === 0 ? (
                <p className="text-sm text-zinc-400 print:text-slate-600">
                  No hay roles definidos todavía.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  {project.brief.roles.map((role) => (
                    <div
                      key={role.id}
                      className="rounded-[4px] border border-white/[0.10] bg-white/[0.03] px-3.5 py-2 print:border-slate-200 print:bg-white"
                    >
                      <div className="text-xs font-semibold text-zinc-100 print:text-slate-900">
                        {role.name}
                      </div>
                      {role.description ? (
                        <div className="mt-0.5 text-[11px] text-zinc-400 print:text-slate-600">
                          {role.description}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 2. Identidad y Dirección de Arte */}
          <section className="print-surface border-b border-white/[0.08] py-8 print:border-b print:border-slate-200 print:py-5">
            <BibleSectionHeader
              number="02"
              title="Identidad y Dirección de Arte"
              subtitle="Personalidad, voz, microcopy, logotipo, sistema cromático WCAG, tipografía, superficies e iconografía."
              icon={Palette}
              editTarget="brand"
              onNavigate={onNavigate}
            />

            <div className="space-y-8">
              {/* Personality, Voice & Microcopy */}
              <div className="print-avoid-break grid gap-8 lg:grid-cols-2">
                <div className="border-t border-white/[0.08] pt-4 print:border-slate-200">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-zinc-100 print:text-slate-900">
                      Personalidad y Voz
                    </h3>
                    {project.brand.personality.archetype ? (
                      <span className="rounded-[3px] border border-white/[0.16] bg-white/[0.06] px-2 py-0.5 text-[11px] font-medium text-zinc-200 print:border-slate-300 print:bg-white print:text-slate-700">
                        {project.brand.personality.archetype}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-300 print:text-slate-700">
                    {project.brand.personality.voiceTone || "Tono de voz por definir."}
                  </p>

                  <div className="mt-4 space-y-3">
                    {personalityAxes.map((axis) => (
                      <div key={axis.left}>
                        <div className="mb-1 flex items-center justify-between text-[11px] text-zinc-400 print:text-slate-600">
                          <span>{axis.left}</span>
                          <span className="font-mono tabular-nums text-zinc-300 print:text-slate-700">
                            {axis.value}/100
                          </span>
                          <span>{axis.right}</span>
                        </div>
                        <div className="h-[3px] w-full overflow-hidden rounded-[1px] bg-white/[0.08] print:bg-slate-200">
                          <div
                            className="h-full rounded-[1px] bg-white/80 print:bg-slate-700"
                            style={{
                              width: `${Math.max(0, Math.min(100, axis.value))}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-white/[0.08] pt-4 print:border-slate-200">
                  <h3 className="mb-3 text-sm font-semibold text-zinc-100 print:text-slate-900">
                    Banco de Microcopy Clave
                  </h3>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {microcopyEntries.map((entry) => (
                      <div
                        key={entry.label}
                        className="rounded-[4px] border border-white/[0.08] bg-white/[0.02] px-3 py-2 print:border-slate-200 print:bg-white"
                      >
                        <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-zinc-400 print:text-slate-500">
                          {entry.label}
                        </div>
                        <div className="mt-0.5 text-xs text-zinc-200 print:text-slate-800">
                          {entry.value || "—"}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Logo & Isotype */}
              <div className="print-avoid-break border-t border-white/[0.08] pt-5 print:border-slate-200">
                <h3 className="mb-3.5 text-sm font-semibold text-zinc-100 print:text-slate-900">
                  Logotipo, Isotipo y Reglas de Uso
                </h3>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="flex flex-col items-center justify-center rounded-[4px] border border-white/[0.10] bg-white/[0.03] p-4 text-center print:border-slate-200 print:bg-white">
                    {project.brand.logo.primaryDataUrl ? (
                      <img
                        src={project.brand.logo.primaryDataUrl}
                        alt={project.brand.logo.primaryLabel || "Logotipo principal"}
                        className="max-h-16 max-w-full object-contain"
                      />
                    ) : (
                      <span className="text-base font-bold tracking-tight text-zinc-100 print:text-slate-900">
                        {project.brand.logo.primaryLabel || project.name}
                      </span>
                    )}
                    <span className="mt-2 text-[11px] text-zinc-400 print:text-slate-500">
                      Logotipo principal
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center rounded-[4px] border border-white/[0.10] bg-white/[0.03] p-4 text-center print:border-slate-200 print:bg-white">
                    {project.brand.logo.isotypeDataUrl ? (
                      <img
                        src={project.brand.logo.isotypeDataUrl}
                        alt={project.brand.logo.isotypeLabel || "Isotipo"}
                        className="max-h-14 max-w-full object-contain"
                      />
                    ) : (
                      <span className="flex h-11 w-11 items-center justify-center rounded-[4px] border border-white/[0.18] bg-white/[0.07] font-mono text-sm font-bold text-zinc-100 print:border-slate-300 print:bg-slate-100 print:text-slate-800">
                        {(project.brand.logo.isotypeLabel || project.name)
                          .slice(0, 2)
                          .toUpperCase()}
                      </span>
                    )}
                    <span className="mt-2 text-[11px] text-zinc-400 print:text-slate-500">
                      Isotipo / Símbolo
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-zinc-300 print:text-slate-700">
                    <div>
                      <span className="font-semibold text-zinc-100 print:text-slate-900">
                        Área de respeto:{" "}
                      </span>
                      {project.brand.logo.clearSpaceRule || "Por definir"}
                    </div>
                    <div>
                      <span className="font-semibold text-zinc-100 print:text-slate-900">
                        Tamaño mínimo:{" "}
                      </span>
                      <span className="font-mono tabular-nums">
                        {project.brand.logo.minSizePx}px
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold text-zinc-100 print:text-slate-900">
                        Monocromático:{" "}
                      </span>
                      {project.brand.logo.monochromeRule || "Por definir"}
                    </div>
                    <div>
                      <span className="font-semibold text-zinc-100 print:text-slate-900">
                        Evitar:{" "}
                      </span>
                      {project.brand.logo.avoidRules || "Por definir"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Color Swatches & WCAG */}
              <div className="space-y-4 border-t border-white/[0.08] pt-5 print:border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-zinc-100 print:text-slate-900">
                    Sistema Cromático (Claro y Oscuro)
                  </h3>
                  <span className="rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-2 py-0.5 text-[11px] text-zinc-300 print:border-slate-300 print:bg-white print:text-slate-700">
                    Tema predeterminado:{" "}
                    {THEME_MODE_LABELS[project.brand.colors.defaultTheme]}
                  </span>
                </div>
                <PaletteSpecimen
                  title="Modo Claro"
                  palette={project.brand.colors.light}
                />
                <PaletteSpecimen
                  title="Modo Oscuro"
                  palette={project.brand.colors.dark}
                />
              </div>

              {/* Typography Specimen */}
              <div className="print-avoid-break border-t border-white/[0.08] pt-5 print:border-slate-200">
                <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Type
                      className="h-4 w-4 text-zinc-400 print:text-slate-600"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-semibold text-zinc-100 print:text-slate-900">
                      Espécimen Tipográfico
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-300 print:text-slate-700">
                    <span className="rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-2 py-0.5 font-mono print:border-slate-200 print:bg-white">
                      Base {project.brand.typography.baseSizePx}px
                    </span>
                    <span className="rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-2 py-0.5 font-mono print:border-slate-200 print:bg-white">
                      Ratio {project.brand.typography.scaleRatio}
                    </span>
                    <span className="rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-2 py-0.5 font-mono print:border-slate-200 print:bg-white">
                      tabular-nums:{" "}
                      {project.brand.typography.useTabularNums
                        ? "Activo"
                        : "Inactivo"}
                    </span>
                  </div>
                </div>

                <div className="mb-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-[4px] border border-white/[0.08] bg-white/[0.02] p-3 print:border-slate-200 print:bg-white">
                    <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-zinc-400 print:text-slate-500">
                      Titulares (peso {project.brand.typography.headingWeight})
                    </div>
                    <div className="mt-1 text-base font-semibold text-zinc-100 print:text-slate-900">
                      {project.brand.typography.headingFont}
                    </div>
                  </div>
                  <div className="rounded-[4px] border border-white/[0.08] bg-white/[0.02] p-3 print:border-slate-200 print:bg-white">
                    <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-zinc-400 print:text-slate-500">
                      Cuerpo (interlineado {project.brand.typography.bodyLineHeight})
                    </div>
                    <div className="mt-1 text-base font-medium text-zinc-100 print:text-slate-900">
                      {project.brand.typography.bodyFont}
                    </div>
                  </div>
                  <div className="rounded-[4px] border border-white/[0.08] bg-white/[0.02] p-3 print:border-slate-200 print:bg-white">
                    <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-zinc-400 print:text-slate-500">
                      Monoespaciada / Datos
                    </div>
                    <div className="mt-1 font-mono text-sm text-zinc-100 print:text-slate-900">
                      {project.brand.typography.monoFont}
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-white/[0.08] border-y border-white/[0.08] print:divide-slate-200 print:border-slate-200">
                  {typeScaleSteps.map((item) => {
                    const roundedPx = Math.round(item.px * 10) / 10;
                    const displayPx = Math.min(34, Math.max(12, roundedPx));
                    return (
                      <div
                        key={item.step}
                        className="flex items-baseline justify-between gap-4 py-2.5"
                      >
                        <div className="flex min-w-0 items-baseline gap-3">
                          <span className="w-8 shrink-0 font-mono text-[11px] text-zinc-400 print:text-slate-500">
                            {item.step}
                          </span>
                          <span
                            className="truncate text-zinc-100 print:text-slate-900"
                            style={{
                              fontSize: `${displayPx}px`,
                              fontWeight:
                                item.step === "base" || item.step === "sm"
                                  ? 400
                                  : project.brand.typography.headingWeight,
                              lineHeight: 1.25,
                            }}
                          >
                            {item.sample}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-zinc-400 print:text-slate-500">
                          {roundedPx}px
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Surfaces, Geometry & Iconography */}
              <div className="print-avoid-break grid gap-8 border-t border-white/[0.08] pt-5 md:grid-cols-2 print:border-slate-200">
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-zinc-100 print:text-slate-900">
                    Superficies y Geometría
                  </h3>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      {
                        label: "SM",
                        value: project.brand.surfaces.borderRadiusSm,
                      },
                      {
                        label: "MD",
                        value: project.brand.surfaces.borderRadiusMd,
                      },
                      {
                        label: "LG",
                        value: project.brand.surfaces.borderRadiusLg,
                      },
                      {
                        label: "Sheet",
                        value: project.brand.surfaces.borderRadiusSheet,
                      },
                    ].map((radius) => (
                      <div
                        key={radius.label}
                        className="flex flex-col items-center rounded-[4px] border border-white/[0.08] bg-white/[0.02] p-2.5 text-center print:border-slate-200 print:bg-white"
                      >
                        <div
                          className="mb-1.5 h-7 w-7 border-2 border-white/55 bg-white/[0.08] print:border-slate-700 print:bg-slate-100"
                          style={{
                            borderRadius: `${Math.min(radius.value, 14)}px`,
                          }}
                        />
                        <span className="text-[10px] font-semibold text-zinc-300 print:text-slate-700">
                          {radius.label}
                        </span>
                        <span className="font-mono text-[10px] tabular-nums text-zinc-400 print:text-slate-500">
                          {radius.value}px
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 space-y-1 text-xs text-zinc-300 print:text-slate-700">
                    <div>
                      <span className="font-semibold text-zinc-100 print:text-slate-900">
                        Elevación:{" "}
                      </span>
                      {ELEVATION_LABELS[project.brand.surfaces.elevationStyle]}
                    </div>
                    <div>
                      <span className="font-semibold text-zinc-100 print:text-slate-900">
                        Desenfoque de vidrio:{" "}
                      </span>
                      {project.brand.surfaces.useGlassBlur
                        ? `Activo (${project.brand.surfaces.blurIntensityPx}px)`
                        : "Desactivado"}
                    </div>
                    {project.brand.surfaces.notes ? (
                      <p className="pt-1 text-zinc-400 print:text-slate-600">
                        {project.brand.surfaces.notes}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 text-sm font-semibold text-zinc-100 print:text-slate-900">
                    Iconografía y Estilo Visual
                  </h3>
                  <div className="space-y-2.5 text-xs text-zinc-300 print:text-slate-700">
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-[3px] border border-white/[0.12] bg-white/[0.04] px-2 py-0.5 print:border-slate-200 print:bg-white">
                        {ICON_STYLE_LABELS[project.brand.iconography.style]} ·{" "}
                        {project.brand.iconography.strokeWidthPx}px
                      </span>
                      <span className="rounded-[3px] border border-white/[0.12] bg-white/[0.04] px-2 py-0.5 print:border-slate-200 print:bg-white">
                        {
                          VISUAL_MEDIUM_LABELS[
                            project.brand.iconography.visualMedium
                          ]
                        }
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold text-zinc-100 print:text-slate-900">
                        Directrices de imagen:{" "}
                      </span>
                      {project.brand.iconography.imageryGuidelines ||
                        "Por definir."}
                    </div>
                    {project.brand.iconography.mapStyleNotes ? (
                      <div>
                        <span className="font-semibold text-zinc-100 print:text-slate-900">
                          Estilo de mapas:{" "}
                        </span>
                        {project.brand.iconography.mapStyleNotes}
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Patrones UX y Plataforma */}
          <section className="print-surface border-b border-white/[0.08] py-8 print:border-b print:border-slate-200 print:py-5">
            <BibleSectionHeader
              number="03"
              title="Patrones UX y Plataforma"
              subtitle="Comportamientos compartidos del sistema y especificaciones técnicas según el alcance activo."
              icon={Layers}
              editTarget="ux"
              onNavigate={onNavigate}
            />

            {nonEmptyUxPatterns.length === 0 ? (
              <p className="text-sm text-zinc-400 print:text-slate-600">
                Todavía no se han documentado patrones UX compartidos.
              </p>
            ) : (
              <div className="grid gap-x-8 gap-y-5 md:grid-cols-2">
                {nonEmptyUxPatterns.map((pattern) => (
                  <div
                    key={pattern.label}
                    className="print-avoid-break border-t border-white/[0.08] pt-3.5 print:border-slate-200"
                  >
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-300 print:text-slate-700">
                      {pattern.label}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-200 print:text-slate-800">
                      {pattern.value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {hasWebScope ? (
                <div className="print-avoid-break rounded-[4px] border border-sky-400/20 bg-white/[0.02] p-4 print:border-slate-200 print:bg-slate-50/60">
                  <div className="mb-3 flex items-center gap-2">
                    <Globe
                      className="h-4 w-4 text-sky-400 print:text-slate-700"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-semibold text-zinc-100 print:text-slate-900">
                      Especificación Web
                    </h3>
                  </div>
                  <dl className="space-y-2 text-xs">
                    <div>
                      <dt className="font-semibold text-zinc-200 print:text-slate-800">
                        Breakpoints
                      </dt>
                      <dd className="text-zinc-400 print:text-slate-600">
                        {project.platformSpecs.web.breakpoints || "Por definir"}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-zinc-200 print:text-slate-800">
                        Sistema de retícula
                      </dt>
                      <dd className="text-zinc-400 print:text-slate-600">
                        {project.platformSpecs.web.gridSystem || "Por definir"}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-zinc-200 print:text-slate-800">
                        Hover, cursor y foco
                      </dt>
                      <dd className="text-zinc-400 print:text-slate-600">
                        {project.platformSpecs.web.hoverCursorRules ||
                          "Por definir"}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-zinc-200 print:text-slate-800">
                        Compatibilidad de navegadores
                      </dt>
                      <dd className="text-zinc-400 print:text-slate-600">
                        {project.platformSpecs.web.browserSupport ||
                          "Por definir"}
                      </dd>
                    </div>
                  </dl>
                </div>
              ) : null}

              {hasAppScope ? (
                <div className="print-avoid-break rounded-[4px] border border-emerald-400/20 bg-white/[0.02] p-4 print:border-slate-200 print:bg-slate-50/60">
                  <div className="mb-3 flex items-center gap-2">
                    <Smartphone
                      className="h-4 w-4 text-emerald-400 print:text-slate-700"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-semibold text-zinc-100 print:text-slate-900">
                      Especificación Aplicación Móvil
                    </h3>
                  </div>
                  <dl className="space-y-2 text-xs">
                    <div>
                      <dt className="font-semibold text-zinc-200 print:text-slate-800">
                        Guías de sistema operativo
                      </dt>
                      <dd className="text-zinc-400 print:text-slate-600">
                        {project.platformSpecs.mobile.osGuidelines ||
                          "Por definir"}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-zinc-200 print:text-slate-800">
                        Área táctil mínima
                      </dt>
                      <dd className="font-mono text-zinc-400 print:text-slate-600">
                        {project.platformSpecs.mobile.minTouchTargetPx}px
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-zinc-200 print:text-slate-800">
                        Áreas seguras (Safe Areas)
                      </dt>
                      <dd className="text-zinc-400 print:text-slate-600">
                        {project.platformSpecs.mobile.safeAreaRules ||
                          "Por definir"}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-zinc-200 print:text-slate-800">
                        Zona del pulgar y gestos
                      </dt>
                      <dd className="text-zinc-400 print:text-slate-600">
                        {[
                          project.platformSpecs.mobile.thumbZoneNotes,
                          project.platformSpecs.mobile.nativeGestures,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Por definir"}
                      </dd>
                    </div>
                  </dl>
                </div>
              ) : null}

              {!hasWebScope && !hasAppScope ? (
                <div className="rounded-[4px] border border-dashed border-white/[0.12] bg-white/[0.02] p-4 text-xs text-zinc-400 md:col-span-2 print:border-slate-300 print:text-slate-600">
                  Alcance configurado solo para Marca. Activa Web o App en Brief
                  y Alcance para incluir especificaciones de plataforma.
                </div>
              ) : null}
            </div>
          </section>

          {/* 4. Flujos y Pantallas por Rol */}
          <section className="print-surface border-b border-white/[0.08] py-8 print:border-b print:border-slate-200 print:py-5">
            <BibleSectionHeader
              number="04"
              title="Flujos y Pantallas por Rol"
              subtitle="Arquitectura funcional de pantallas clave, elementos y estados contemplados por cada perfil."
              icon={GitBranch}
              editTarget="flows"
              onNavigate={onNavigate}
            />

            {flowsByRole.length === 0 ? (
              <p className="text-sm text-zinc-400 print:text-slate-600">
                No hay flujos ni pantallas definidas todavía.
              </p>
            ) : (
              <div className="space-y-6">
                {flowsByRole.map((group) => (
                  <div key={group.roleName} className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center rounded-[3px] border border-white/[0.18] bg-white/[0.08] px-2.5 py-0.5 text-xs font-semibold text-zinc-100 print:border-slate-300 print:bg-slate-100 print:text-slate-800">
                        Rol: {group.roleName}
                      </span>
                      <span className="text-xs text-zinc-400 print:text-slate-500">
                        {group.flows.length}{" "}
                        {group.flows.length === 1 ? "flujo" : "flujos"}
                      </span>
                    </div>

                    <div className="space-y-5">
                      {group.flows.map((flow) => (
                        <div
                          key={flow.id}
                          className="border-t border-white/[0.08] pt-4 print:border-slate-200"
                        >
                          <div className="mb-3 flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-zinc-100 print:text-slate-900">
                              {flow.category}
                            </h3>
                            <span className="font-mono text-[11px] text-zinc-400 print:text-slate-500">
                              {flow.screens.length}{" "}
                              {flow.screens.length === 1
                                ? "pantalla"
                                : "pantallas"}
                            </span>
                          </div>

                          {flow.screens.length === 0 ? (
                            <p className="text-xs text-zinc-400 print:text-slate-600">
                              Sin pantallas definidas en este flujo.
                            </p>
                          ) : (
                            <div className="grid gap-3 md:grid-cols-2">
                              {flow.screens.map((screen) => {
                                const statusMeta =
                                  SCREEN_STATUS_META[screen.status];
                                return (
                                  <div
                                    key={screen.id}
                                    className="print-avoid-break rounded-[4px] border border-white/[0.08] bg-white/[0.02] p-3.5 print:border-slate-200 print:bg-white"
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <h4 className="text-xs font-semibold text-zinc-100 print:text-slate-900">
                                        {screen.name}
                                      </h4>
                                      <span
                                        className={`shrink-0 rounded-[3px] border px-1.5 py-0.5 text-[10px] font-medium ${statusMeta.badgeClasses}`}
                                      >
                                        {statusMeta.label}
                                      </span>
                                    </div>
                                    {screen.purpose ? (
                                      <p className="mt-1 text-xs leading-relaxed text-zinc-400 print:text-slate-600">
                                        {screen.purpose}
                                      </p>
                                    ) : null}

                                    {screen.keyElements.length > 0 ? (
                                      <div className="mt-2.5">
                                        <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-zinc-500">
                                          Elementos clave
                                        </div>
                                        <div className="flex flex-wrap gap-1">
                                          {screen.keyElements.map((el, idx) => (
                                            <span
                                              key={`${screen.id}-el-${idx}`}
                                              className="rounded-[3px] border border-white/[0.10] bg-white/[0.03] px-1.5 py-0.5 text-[11px] text-zinc-300 print:border-slate-200 print:bg-slate-50 print:text-slate-700"
                                            >
                                              {el}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    ) : null}

                                    {screen.states.length > 0 ? (
                                      <div className="mt-2">
                                        <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-zinc-500">
                                          Estados
                                        </div>
                                        <div className="flex flex-wrap gap-1">
                                          {screen.states.map((st, idx) => (
                                            <span
                                              key={`${screen.id}-st-${idx}`}
                                              className="rounded-[3px] border border-white/[0.14] bg-white/[0.06] px-1.5 py-0.5 text-[11px] text-zinc-200 print:border-slate-300 print:bg-slate-100 print:text-slate-700"
                                            >
                                              {st}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    ) : null}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 5. Referencias Guardadas */}
          <section className="print-surface py-8 last:border-b-0 print:py-5">
            <BibleSectionHeader
              number="05"
              title="Referencias Guardadas"
              subtitle="Índice consolidado de referentes visuales, benchmarks y enlaces anotados para el proyecto."
              icon={Bookmark}
              editTarget="references"
              onNavigate={onNavigate}
            />

            {project.references.length === 0 ? (
              <p className="text-sm text-zinc-400 print:text-slate-600">
                No hay referencias guardadas todavía.
              </p>
            ) : (
              <div className="divide-y divide-white/[0.08] border-y border-white/[0.08] print:divide-slate-200 print:border-slate-200">
                {project.references.map((ref) => (
                  <div
                    key={ref.id}
                    className="print-avoid-break flex flex-col gap-2 py-4 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-zinc-100 print:text-slate-900">
                          {ref.title}
                        </h3>
                        <span className="rounded-[3px] border border-white/[0.10] bg-white/[0.03] px-2 py-0.5 text-[10px] font-medium text-zinc-300 print:border-slate-200 print:bg-slate-100 print:text-slate-700">
                          {ref.category}
                        </span>
                        <span className="rounded-[3px] border border-white/[0.16] bg-white/[0.06] px-2 py-0.5 text-[10px] font-medium text-zinc-200 print:border-slate-300 print:bg-slate-50 print:text-slate-700">
                          {MODULE_LABELS[ref.sectionTag]}
                        </span>
                      </div>
                      {ref.notes ? (
                        <p className="mt-1 text-xs leading-relaxed text-zinc-400 print:text-slate-600">
                          {ref.notes}
                        </p>
                      ) : null}
                    </div>

                    {ref.url ? (
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-zinc-200 underline decoration-white/25 underline-offset-2 transition-colors hover:text-white print:text-slate-700 print:underline"
                      >
                        <span className="max-w-[220px] truncate">{ref.url}</span>
                        <ExternalLink
                          className="no-print print:hidden h-3 w-3 shrink-0"
                          aria-hidden="true"
                        />
                      </a>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </section>
        </article>
      )}
    </div>
  );
}
