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
      return "border-emerald-500/40 bg-emerald-500/15 text-emerald-300";
    case "AA":
      return "border-sky-500/40 bg-sky-500/15 text-sky-300";
    case "AA Large":
      return "border-amber-500/40 bg-amber-500/15 text-amber-300";
    case "Fail":
      return "border-rose-500/40 bg-rose-500/15 text-rose-300";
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
    <div className="space-y-6">
      {/* Top Toolbar: Mode Switcher & Default Theme */}
      <SectionCard
        title="Paleta Semántica de Color"
        description="Edita los tokens de Modo Claro y Modo Oscuro con verificación automática de contraste WCAG 2.1."
        badge={
          <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300">
            <Palette className="h-3 w-3" aria-hidden="true" />
            14 tokens por tema
          </span>
        }
        action={
          <div className="flex flex-wrap items-center gap-2">
            {/* Editing Mode Toggle */}
            <div
              className="inline-flex rounded-xl border border-[#232a3a] bg-[#0b0d12] p-0.5"
              role="group"
              aria-label="Modo de paleta en edición"
            >
              <button
                type="button"
                onClick={() => setEditingMode("light")}
                aria-pressed={editingMode === "light"}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  editingMode === "light"
                    ? "bg-amber-400/20 text-amber-200"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                Modo Claro
              </button>
              <button
                type="button"
                onClick={() => setEditingMode("dark")}
                aria-pressed={editingMode === "dark"}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  editingMode === "dark"
                    ? "bg-indigo-500/25 text-indigo-200"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                Modo Oscuro
              </button>
            </div>
          </div>
        }
      >
        {/* Default Theme Preference */}
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-[#232a3a] bg-[#0b0d12] p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-200">
              Tema predeterminado del sistema
            </p>
            <p className="text-[11px] text-slate-400">
              Define la apariencia inicial del producto antes de que el usuario elija preferencia.
            </p>
          </div>
          <div className="inline-flex shrink-0 rounded-xl border border-[#232a3a] bg-[#131720] p-0.5">
            {DEFAULT_THEME_OPTIONS.map((option) => {
              const Icon = option.icon;
              const selected = colors.defaultTheme === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onUpdateColors({ defaultTheme: option.value })}
                  aria-pressed={selected}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    selected
                      ? "bg-indigo-500 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grouped Color Pickers */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {COLOR_GROUPS.map((group) => (
            <div
              key={group.title}
              className="rounded-xl border border-[#232a3a] bg-[#0b0d12] p-4"
            >
              <h3 className="mb-3.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
                {group.title}
              </h3>

              <div className="space-y-3">
                {group.tokens.map((token) => {
                  const rawValue = activePalette[token.key];
                  const valid = isValidHex(rawValue);
                  const pickerValue = normalizeHexForPicker(rawValue);
                  const inputId = `color-${editingMode}-${token.key}`;

                  return (
                    <div
                      key={token.key}
                      className="flex flex-col gap-2 rounded-xl border border-[#232a3a]/80 bg-[#131720] p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <label
                          htmlFor={inputId}
                          className="block text-xs font-semibold text-slate-100"
                        >
                          {token.label}
                        </label>
                        <p className="text-[11px] text-slate-400">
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
                          className="h-9 w-10 cursor-pointer rounded-lg border border-[#232a3a] bg-transparent p-0.5"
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
                            className={`w-full rounded-lg border bg-[#0b0d12] px-2.5 py-1.5 font-mono text-xs uppercase text-slate-100 focus:outline-none focus:ring-2 ${
                              valid
                                ? "border-[#232a3a] focus:border-indigo-500/70 focus:ring-indigo-500/20"
                                : "border-rose-500/70 focus:border-rose-400 focus:ring-rose-500/25"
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
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Live WCAG Contrast Matrix */}
        <SectionCard
          title="Matriz de Contraste WCAG 2.1"
          description={`Evaluación automática para ${
            editingMode === "light" ? "Modo Claro" : "Modo Oscuro"
          } según tu objetivo (${accessibilityTarget}).`}
          className="xl:col-span-7"
          badge={
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] tabular-nums ${
                passingCount === contrastPairs.length
                  ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                  : "border-amber-500/35 bg-amber-500/15 text-amber-300"
              }`}
            >
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              {passingCount}/{contrastPairs.length} cumplen {accessibilityTarget}
            </span>
          }
        >
          <div className="space-y-2.5">
            {contrastPairs.map((pair) => (
              <div
                key={pair.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#232a3a] bg-[#0b0d12] px-3.5 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {/* Live Sample Swatch */}
                  <div
                    className="flex h-10 w-12 shrink-0 items-center justify-center rounded-lg border border-white/10 text-xs font-bold shadow-inner"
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
                    <p className="truncate text-xs font-semibold text-slate-100">
                      {pair.label}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
                      {pair.foregroundHex.toUpperCase()} /{" "}
                      {pair.backgroundHex.toUpperCase()}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold tabular-nums text-slate-200">
                    {pair.evaluation.ratio.toFixed(2)}:1
                  </span>
                  <span
                    className={`inline-flex min-w-[74px] justify-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getGradeBadgeClasses(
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
                      className="h-4 w-4 text-amber-400"
                      aria-label={`Por debajo del objetivo ${accessibilityTarget}`}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-slate-400">
            Referencia WCAG 2.1 texto normal: <strong className="text-slate-300">AA ≥ 4.5:1</strong>{" "}
            · <strong className="text-slate-300">AAA ≥ 7.0:1</strong> ·{" "}
            <strong className="text-slate-300">AA Large ≥ 3.0:1</strong>.
          </p>
        </SectionCard>

        {/* Live Mini UI Preview Card */}
        <SectionCard
          title="Vista Previa en Vivo"
          description={`Previsualización real con los tokens activos de ${
            editingMode === "light" ? "Modo Claro" : "Modo Oscuro"
          }.`}
          className="xl:col-span-5"
        >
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
                Comprueba jerarquía entre superficie base, bordes y contraste de
                lectura secundario.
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
        </SectionCard>
      </div>
    </div>
  );
}
