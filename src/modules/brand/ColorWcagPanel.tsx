import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Monitor,
  Moon,
  Palette,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { useState } from "react";
import { SectionCard } from "../../components/ui/StudioPrimitives.tsx";
import type {
  AccessibilityTarget,
  BrandIdentity,
  ColorPalette,
  ColorSystem,
  ThemeMode,
} from "../../types/design.ts";
import { isValidHex, type ContrastGrade } from "../../utils/contrast.ts";
import {
  evaluatePaletteContrastPairs,
  normalizeHexForPicker,
} from "./brandUtils.ts";

export interface ColorWcagPanelProps {
  projectName: string;
  accessibilityTarget: AccessibilityTarget;
  brand: BrandIdentity;
  onUpdateColors: (patch: Partial<ColorSystem>) => void;
}

type EditableThemeMode = "light" | "dark";

interface ColorTokenMeta {
  key: keyof ColorPalette;
  label: string;
  hint: string;
}

interface ColorGroup {
  title: string;
  tokens: readonly ColorTokenMeta[];
}

const COLOR_GROUPS: readonly ColorGroup[] = [
  {
    title: "Marca e Interacción",
    tokens: [
      {
        key: "primary",
        label: "Primario",
        hint: "Botones principales, enlaces clave y foco.",
      },
      {
        key: "primaryForeground",
        label: "Texto sobre Primario",
        hint: "Texto e iconos encima del color primario.",
      },
      {
        key: "secondary",
        label: "Secundario",
        hint: "Acciones secundarias y contenedores de apoyo.",
      },
      {
        key: "accent",
        label: "Acento",
        hint: "Insignias, indicadores activos y detalles focales.",
      },
    ],
  },
  {
    title: "Fondos, Superficies y Bordes",
    tokens: [
      {
        key: "background",
        label: "Fondo",
        hint: "Lienzo base de la aplicación o sitio web.",
      },
      {
        key: "surface",
        label: "Superficie",
        hint: "Tarjetas estándar, barras laterales y paneles.",
      },
      {
        key: "surfaceElevated",
        label: "Superficie Elevada",
        hint: "Modales, menús desplegables y hojas flotantes.",
      },
      {
        key: "border",
        label: "Borde",
        hint: "Líneas divisorias, contornos e inputs.",
      },
    ],
  },
  {
    title: "Tipografía y Lectura",
    tokens: [
      {
        key: "textPrimary",
        label: "Texto Principal",
        hint: "Titulares, etiquetas críticas y cuerpo principal.",
      },
      {
        key: "textSecondary",
        label: "Texto Secundario",
        hint: "Subtítulos, metadatos, pistas y marcas de tiempo.",
      },
    ],
  },
  {
    title: "Estados Semánticos",
    tokens: [
      {
        key: "success",
        label: "Éxito",
        hint: "Confirmaciones, estados completados y validaciones.",
      },
      {
        key: "warning",
        label: "Alerta",
        hint: "Advertencias preventivas y demoras moderadas.",
      },
      {
        key: "error",
        label: "Error",
        hint: "Fallos críticos, validaciones y cancelaciones.",
      },
      {
        key: "info",
        label: "Info",
        hint: "Mensajes informativos, ayudas y avisos neutros.",
      },
    ],
  },
];

const DEFAULT_THEME_OPTIONS: readonly {
  value: ThemeMode;
  label: string;
  icon: typeof Sun;
}[] = [
  { value: "light", label: "Claro", icon: Sun },
  { value: "dark", label: "Oscuro", icon: Moon },
  { value: "system", label: "Sistema", icon: Monitor },
];

function getGradeBadgeClasses(grade: ContrastGrade): string {
  switch (grade) {
    case "AAA":
      return "border-emerald-400/35 bg-emerald-400/10 text-emerald-300";
    case "AA":
      return "border-sky-400/35 bg-sky-400/10 text-sky-300";
    case "AA Large":
      return "border-amber-300/35 bg-amber-300/10 text-amber-300";
    case "Fail":
      return "border-rose-400/35 bg-rose-400/10 text-rose-400";
  }
}

export function ColorWcagPanel({
  projectName,
  accessibilityTarget,
  brand,
  onUpdateColors,
}: ColorWcagPanelProps) {
  const { colors, typography, surfaces } = brand;
  const [editingMode, setEditingMode] = useState<EditableThemeMode>(
    colors.defaultTheme === "light" ? "light" : "dark",
  );

  const activePalette = colors[editingMode];
  const contrastPairs = evaluatePaletteContrastPairs(
    activePalette,
    accessibilityTarget,
  );
  const passingCount = contrastPairs.filter((pair) => pair.meetsTarget).length;

  const handleUpdateToken = (key: keyof ColorPalette, value: string) => {
    onUpdateColors({
      [editingMode]: {
        ...activePalette,
        [key]: value,
      },
    });
  };

  return (
    <div>
      {/* Top Toolbar: Mode Switcher & Default Theme */}
      <SectionCard
        title="Paleta Semántica de Color"
        description="Edita los tokens de Modo Claro y Modo Oscuro con verificación automática de contraste WCAG 2.1."
        badge={
          <span className="inline-flex items-center gap-1 rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-zinc-300">
            <Palette className="h-3 w-3 text-zinc-400" aria-hidden="true" />
            14 tokens por tema
          </span>
        }
        action={
          <div className="flex flex-wrap items-center gap-2">
            {/* Editing Mode Segmented Glass Toggle */}
            <div
              className="liquid-glass-subtle inline-flex rounded-[4px] p-0.5"
              role="group"
              aria-label="Modo de paleta en edición"
            >
              <button
                type="button"
                onClick={() => setEditingMode("light")}
                aria-pressed={editingMode === "light"}
                className={`inline-flex items-center gap-1.5 rounded-[3px] px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  editingMode === "light"
                    ? "bg-white/[0.14] text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                Modo Claro
              </button>
              <button
                type="button"
                onClick={() => setEditingMode("dark")}
                aria-pressed={editingMode === "dark"}
                className={`inline-flex items-center gap-1.5 rounded-[3px] px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  editingMode === "dark"
                    ? "bg-white/[0.14] text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                Modo Oscuro
              </button>
            </div>
          </div>
        }
      >
        {/* Default Theme Preference — de-carded editorial row */}
        <div className="mb-7 flex flex-col gap-3 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-zinc-200">
              Tema predeterminado del sistema
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-400">
              Define la apariencia inicial del producto antes de que el usuario
              elija preferencia.
            </p>
          </div>
          <div className="liquid-glass-subtle inline-flex shrink-0 rounded-[4px] p-0.5">
            {DEFAULT_THEME_OPTIONS.map((option) => {
              const Icon = option.icon;
              const selected = colors.defaultTheme === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onUpdateColors({ defaultTheme: option.value })}
                  aria-pressed={selected}
                  className={`inline-flex items-center gap-1.5 rounded-[3px] px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    selected
                      ? "bg-white/[0.14] text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grouped Color Pickers — open editorial rows on canvas */}
        <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-2">
          {COLOR_GROUPS.map((group) => (
            <div key={group.title}>
              <h3 className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
                {group.title}
              </h3>

              <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {group.tokens.map((token) => {
                  const rawValue = activePalette[token.key];
                  const valid = isValidHex(rawValue);
                  const pickerValue = normalizeHexForPicker(rawValue);
                  const inputId = `color-${editingMode}-${token.key}`;

                  return (
                    <div
                      key={token.key}
                      className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <label
                          htmlFor={inputId}
                          className="block text-xs font-semibold text-zinc-100"
                        >
                          {token.label}
                        </label>
                        <p className="text-[11px] text-zinc-400">
                          {token.hint}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <input
                          type="color"
                          aria-label={`Selector visual para ${token.label}`}
                          value={pickerValue}
                          onChange={(event) =>
                            handleUpdateToken(
                              token.key,
                              event.target.value.toUpperCase(),
                            )
                          }
                          className="h-8 w-9 cursor-pointer rounded-[4px] border border-white/[0.14] bg-transparent p-0.5"
                        />
                        <div className="w-28">
                          <input
                            id={inputId}
                            type="text"
                            value={rawValue}
                            maxLength={7}
                            aria-invalid={!valid}
                            onChange={(event) =>
                              handleUpdateToken(token.key, event.target.value)
                            }
                            placeholder="#000000"
                            className={`w-full rounded-[4px] border bg-white/[0.03] px-2.5 py-1.5 font-mono text-xs uppercase text-zinc-100 focus:outline-none focus:ring-1 ${
                              valid
                                ? "border-white/[0.10] hover:border-white/[0.18] focus:border-white/40 focus:ring-white/20"
                                : "border-rose-400/70 focus:border-rose-400 focus:ring-rose-400/25"
                            }`}
                          />
                          {!valid ? (
                            <span className="mt-0.5 block text-[10px] text-rose-400">
                              Hex inválido
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Bottom Split: WCAG Contrast Matrix & Live Mini UI Preview */}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        {/* Live WCAG Contrast Matrix */}
        <SectionCard
          title="Matriz de Contraste WCAG 2.1"
          description={`Evaluación automática para ${
            editingMode === "light" ? "Modo Claro" : "Modo Oscuro"
          } según tu objetivo (${accessibilityTarget}).`}
          className="border-b-0 xl:col-span-7"
          badge={
            <span
              className={`inline-flex items-center gap-1 rounded-[3px] border px-2 py-0.5 font-mono text-[11px] tabular-nums ${
                passingCount === contrastPairs.length
                  ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-300"
                  : "border-amber-300/35 bg-amber-300/10 text-amber-300"
              }`}
            >
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              {passingCount}/{contrastPairs.length} cumplen {accessibilityTarget}
            </span>
          }
        >
          <div className="liquid-glass-subtle divide-y divide-white/[0.08] rounded-[6px] px-4 py-1">
            {contrastPairs.map((pair) => (
              <div
                key={pair.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {/* Live Sample Swatch */}
                  <div
                    className="flex h-9 w-11 shrink-0 items-center justify-center rounded-[4px] border border-white/15 text-xs font-bold shadow-inner"
                    style={{
                      backgroundColor: isValidHex(pair.backgroundHex)
                        ? pair.backgroundHex
                        : "#0B0D12",
                      color: isValidHex(pair.foregroundHex)
                        ? pair.foregroundHex
                        : "#FFFFFF",
                    }}
                  >
                    Aa
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-zinc-100">
                      {pair.label}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-zinc-400">
                      {pair.foregroundHex.toUpperCase()} /{" "}
                      {pair.backgroundHex.toUpperCase()}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold tabular-nums text-zinc-200">
                    {pair.evaluation.ratio.toFixed(2)}:1
                  </span>
                  <span
                    className={`inline-flex min-w-[70px] justify-center rounded-[3px] border px-2 py-0.5 font-mono text-[11px] font-semibold ${getGradeBadgeClasses(
                      pair.evaluation.grade,
                    )}`}
                  >
                    {pair.evaluation.grade}
                  </span>
                  {pair.meetsTarget ? (
                    <CheckCircle2
                      className="h-4 w-4 text-emerald-400"
                      aria-label={`Cumple objetivo ${accessibilityTarget}`}
                    />
                  ) : (
                    <AlertTriangle
                      className="h-4 w-4 text-amber-300"
                      aria-label={`Por debajo del objetivo ${accessibilityTarget}`}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-zinc-400">
            Referencia WCAG 2.1 texto normal:{" "}
            <strong className="text-zinc-200">AA ≥ 4.5:1</strong> ·{" "}
            <strong className="text-zinc-200">AAA ≥ 7.0:1</strong> ·{" "}
            <strong className="text-zinc-200">AA Large ≥ 3.0:1</strong>.
          </p>
        </SectionCard>

        {/* Live Mini UI Preview Stage */}
        <SectionCard
          title="Vista Previa en Vivo"
          description={`Previsualización real con los tokens activos de ${
            editingMode === "light" ? "Modo Claro" : "Modo Oscuro"
          }.`}
          className="border-b-0 xl:col-span-5"
        >
          <div className="liquid-glass rounded-[6px] p-4">
            <div
              className="overflow-hidden border p-4 transition-colors"
              style={{
                backgroundColor: activePalette.background,
                borderColor: activePalette.border,
                color: activePalette.textPrimary,
                borderRadius: `${surfaces.borderRadiusLg}px`,
                fontFamily: `"${typography.bodyFont}", system-ui, sans-serif`,
              }}
            >
              {/* Header & Accent Chip */}
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span
                    className="inline-block text-[10px] font-semibold uppercase tracking-wider"
                    style={{ color: activePalette.accent }}
                  >
                    {projectName || "Sistema Visual"}
                  </span>
                  <h4
                    className="text-base leading-snug"
                    style={{
                      fontFamily: `"${typography.headingFont}", system-ui, sans-serif`,
                      fontWeight: typography.headingWeight,
                      color: activePalette.textPrimary,
                    }}
                  >
                    Panel de Estado
                  </h4>
                </div>

                <span
                  className="px-2.5 py-1 text-[11px] font-semibold"
                  style={{
                    backgroundColor: `${activePalette.info}20`,
                    color: activePalette.info,
                    borderRadius: `${surfaces.borderRadiusSm}px`,
                  }}
                >
                  En línea
                </span>
              </div>

              {/* Surface Card */}
              <div
                className="mt-3.5 border p-3.5"
                style={{
                  backgroundColor: activePalette.surface,
                  borderColor: activePalette.border,
                  borderRadius: `${surfaces.borderRadiusMd}px`,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-xs font-semibold"
                    style={{ color: activePalette.textPrimary }}
                  >
                    Resumen operativo
                  </span>
                  <span
                    className="px-2 py-0.5 text-[10px] font-semibold"
                    style={{
                      backgroundColor: `${activePalette.success}22`,
                      color: activePalette.success,
                      borderRadius: `${surfaces.borderRadiusSm}px`,
                    }}
                  >
                    Verificado
                  </span>
                </div>
                <p
                  className="mt-1.5 text-xs leading-relaxed"
                  style={{ color: activePalette.textSecondary }}
                >
                  Comprueba jerarquía entre superficie base, bordes y contraste
                  de lectura secundario.
                </p>

                {/* Elevated Sub-Card */}
                <div
                  className="mt-3 flex items-center justify-between border px-3 py-2"
                  style={{
                    backgroundColor: activePalette.surfaceElevated,
                    borderColor: activePalette.border,
                    borderRadius: `${surfaces.borderRadiusSm}px`,
                  }}
                >
                  <span
                    className="flex items-center gap-1.5 text-[11px] font-medium"
                    style={{ color: activePalette.warning }}
                  >
                    <Info className="h-3.5 w-3.5" aria-hidden="true" />
                    Aviso preventivo
                  </span>
                  <span
                    className="font-mono text-xs font-semibold tabular-nums"
                    style={{ color: activePalette.textPrimary }}
                  >
                    99.4%
                  </span>
                </div>
              </div>

              {/* Semantic Error Alert */}
              <div
                className="mt-3 flex items-center gap-2 border px-3 py-2 text-xs"
                style={{
                  backgroundColor: `${activePalette.error}18`,
                  borderColor: `${activePalette.error}55`,
                  color: activePalette.error,
                  borderRadius: `${surfaces.borderRadiusMd}px`,
                }}
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="font-medium">
                  Alerta semántica de error sobre fondo activo.
                </span>
              </div>

              {/* Actions */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className="flex-1 px-3.5 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: activePalette.primary,
                    color: activePalette.primaryForeground,
                    borderRadius: `${surfaces.borderRadiusMd}px`,
                  }}
                >
                  Acción primaria
                </button>
                <button
                  type="button"
                  className="px-3.5 py-2 text-xs font-medium"
                  style={{
                    backgroundColor: activePalette.secondary,
                    color: "#FFFFFF",
                    borderRadius: `${surfaces.borderRadiusMd}px`,
                  }}
                >
                  Secundaria
                </button>
              </div>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
