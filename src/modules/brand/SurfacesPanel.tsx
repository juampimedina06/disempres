import { Check, Layers, Sparkles } from "lucide-react";
import {
  FieldLabel,
  SectionCard,
  StudioTextarea,
} from "../../components/ui/StudioPrimitives.tsx";
import type { BrandIdentity, SurfaceSystem } from "../../types/design.ts";
import { ELEVATION_OPTIONS, getElevationCssStyle } from "./brandUtils.ts";

export interface SurfacesPanelProps {
  brand: BrandIdentity;
  onUpdateSurfaces: (patch: Partial<SurfaceSystem>) => void;
}

interface RadiusSliderConfig {
  key:
    | "borderRadiusSm"
    | "borderRadiusMd"
    | "borderRadiusLg"
    | "borderRadiusSheet";
  label: string;
  usage: string;
  max: number;
}

const RADIUS_SLIDERS: readonly RadiusSliderConfig[] = [
  {
    key: "borderRadiusSm",
    label: "Radio SM (Pequeño)",
    usage: "Chips, insignias, casillas y etiquetas compactas.",
    max: 16,
  },
  {
    key: "borderRadiusMd",
    label: "Radio MD (Medio)",
    usage: "Botones, campos de texto y selectores.",
    max: 24,
  },
  {
    key: "borderRadiusLg",
    label: "Radio LG (Grande)",
    usage: "Tarjetas principales, paneles y contenedores.",
    max: 32,
  },
  {
    key: "borderRadiusSheet",
    label: "Radio Sheet / Modal",
    usage: "Hojas inferiores deslizables y diálogos modales.",
    max: 40,
  },
];

export function SurfacesPanel({
  brand,
  onUpdateSurfaces,
}: SurfacesPanelProps) {
  const { surfaces, colors } = brand;
  const previewPalette =
    colors.defaultTheme === "light" ? colors.light : colors.dark;
  const elevationCss = getElevationCssStyle(
    surfaces.elevationStyle,
    previewPalette.border,
  );

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        {/* Left Controls */}
        <div className="space-y-2 xl:col-span-7">
          <SectionCard
            title="Radios de Borde y Geometría"
            description="Ajusta la curvatura progresiva desde microcomponentes hasta hojas inferiores."
            badge={
              <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-white/[0.12] bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-200">
                <Layers className="h-3 w-3 text-zinc-400" aria-hidden="true" />4 niveles
              </span>
            }
          >
            <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
              {RADIUS_SLIDERS.map((slider) => {
                const value = surfaces[slider.key];
                const id = `surface-${slider.key}`;

                return (
                  <div
                    key={slider.key}
                    className="border-b border-white/[0.08] pb-5"
                  >
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <label
                        htmlFor={id}
                        className="text-xs font-semibold text-zinc-100"
                      >
                        {slider.label}
                      </label>
                      <span className="font-mono text-xs tabular-nums text-zinc-100">
                        {value}px
                      </span>
                    </div>

                    <input
                      id={id}
                      type="range"
                      min={0}
                      max={slider.max}
                      step={1}
                      value={value}
                      onChange={(event) =>
                        onUpdateSurfaces({
                          [slider.key]: Number(event.target.value),
                        })
                      }
                      className="h-1 w-full cursor-pointer appearance-none rounded-[2px] bg-white/[0.14] accent-white"
                    />

                    <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-500">
                      <span>0px recto</span>
                      <span>{slider.max}px</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                      {slider.usage}
                    </p>
                  </div>
                );
              })}
            </div>
          </SectionCard>

          <SectionCard
            title="Elevación, Sombras y Glassmorphism"
            description="Define cómo se separan los planos en profundidad y si el sistema admite superficies translúcidas."
            className="border-b-0"
          >
            <FieldLabel
              label="Estilo de elevación"
              hint="Determina el tratamiento de bordes y sombras en tarjetas y paneles."
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {ELEVATION_OPTIONS.map((option) => {
                const selected = surfaces.elevationStyle === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() =>
                      onUpdateSurfaces({ elevationStyle: option.value })
                    }
                    aria-pressed={selected}
                    className={`flex items-start justify-between gap-3 rounded-[4px] border p-3.5 text-left transition-all ${
                      selected
                        ? "border-white/35 bg-white/[0.10] text-white"
                        : "border-white/[0.08] bg-white/[0.015] hover:border-white/[0.20] hover:bg-white/[0.03]"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-semibold text-zinc-100">
                        {option.label}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        {option.description}
                      </p>
                    </div>
                    <div
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border ${
                        selected
                          ? "border-white/60 bg-white text-[#06080b]"
                          : "border-white/[0.18] bg-transparent text-transparent"
                      }`}
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Glassmorphism Toggle + Blur Slider — De-carded Editorial Block */}
            <div className="mt-6 border-t border-white/[0.08] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-zinc-100">
                    Desenfoque Glassmorphism (<code>backdrop-filter</code>)
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Aplica desenfoque translúcido en cabeceras fijas, barras flotantes
                    y tarjetas sobre mapas.
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={surfaces.useGlassBlur}
                  aria-label="Activar desenfoque glassmorphism"
                  onClick={() =>
                    onUpdateSurfaces({ useGlassBlur: !surfaces.useGlassBlur })
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-[3px] border transition-colors ${
                    surfaces.useGlassBlur
                      ? "border-white/40 bg-white/[0.18]"
                      : "border-white/[0.12] bg-white/[0.03]"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-[2px] bg-white shadow transition-transform ${
                      surfaces.useGlassBlur ? "translate-x-5" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div
                className={`mt-4 pt-2 transition-opacity ${
                  surfaces.useGlassBlur ? "opacity-100" : "opacity-45"
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="surface-blur-intensity"
                    className="text-xs font-medium text-zinc-300"
                  >
                    Intensidad del desenfoque
                  </label>
                  <span className="font-mono text-xs tabular-nums text-zinc-100">
                    {surfaces.blurIntensityPx}px
                  </span>
                </div>
                <input
                  id="surface-blur-intensity"
                  type="range"
                  min={0}
                  max={32}
                  step={1}
                  disabled={!surfaces.useGlassBlur}
                  value={surfaces.blurIntensityPx}
                  onChange={(event) =>
                    onUpdateSurfaces({
                      blurIntensityPx: Number(event.target.value),
                    })
                  }
                  className="h-1 w-full cursor-pointer appearance-none rounded-[2px] bg-white/[0.14] accent-white disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <div className="mt-6 border-t border-white/[0.08] pt-5">
              <FieldLabel
                htmlFor="surface-notes"
                label="Notas de superficie y arquitectura visual"
                hint="Reglas para jerarquía de planos, bordes internos o restricciones de rendimiento en móvil."
              />
              <StudioTextarea
                id="surface-notes"
                rows={2}
                value={surfaces.notes}
                onChange={(event) =>
                  onUpdateSurfaces({ notes: event.target.value })
                }
                placeholder="Ej. Priorizar contraste tonal y borde de 1px; reservar glassmorphism solo para controles flotantes sobre mapas."
              />
            </div>
          </SectionCard>
        </div>

        {/* Right Live Surface & Glassmorphism Preview Stage */}
        <div className="xl:col-span-5">
          <SectionCard
            title="Vista Previa de Superficies"
            description="Tarjeta, botón, overlay glassmorphism y bottom sheet con tus valores en tiempo real."
            badge={
              <span className="inline-flex items-center gap-1 rounded-[3px] border border-white/[0.12] bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-zinc-200">
                <Sparkles className="h-3 w-3 text-zinc-400" aria-hidden="true" />
                En vivo
              </span>
            }
            className="sticky top-24 border-b-0"
          >
            {/* Liquid Glass Frame around Preview Stage */}
            <div className="liquid-glass rounded-[6px] p-3">
              {/* Rich Subtle Gradient Backdrop so Blur & Shadows are Clearly Visible */}
              <div
                className="relative overflow-hidden rounded-[4px] border border-white/[0.10] p-5 pb-0"
                style={{
                  background: `radial-gradient(circle at 18% 15%, ${previewPalette.primary}45 0%, transparent 48%), radial-gradient(circle at 85% 32%, ${previewPalette.accent}42 0%, transparent 45%), ${previewPalette.background}`,
                }}
              >
                {/* Decorative geometric orb behind glass bar */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 left-12 h-20 w-20 rounded-full opacity-75 blur-[1px]"
                  style={{
                    background: `linear-gradient(135deg, ${previewPalette.primary}, ${previewPalette.accent})`,
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-8 right-10 h-14 w-14 rotate-12 rounded-[6px] opacity-70"
                  style={{
                    backgroundColor: previewPalette.accent,
                  }}
                />

                {/* 1. Frosted Glass Overlay Bar */}
                <div
                  className="relative z-10 mb-5 flex items-center justify-between px-4 py-3 transition-all"
                  style={{
                    borderRadius: `${surfaces.borderRadiusLg}px`,
                    border: `1px solid ${previewPalette.border}`,
                    backgroundColor: surfaces.useGlassBlur
                      ? colors.defaultTheme === "light"
                        ? "rgba(255, 255, 255, 0.58)"
                        : "rgba(19, 23, 32, 0.58)"
                      : previewPalette.surfaceElevated,
                    backdropFilter: surfaces.useGlassBlur
                      ? `blur(${surfaces.blurIntensityPx}px)`
                      : "none",
                    WebkitBackdropFilter: surfaces.useGlassBlur
                      ? `blur(${surfaces.blurIntensityPx}px)`
                      : "none",
                    color: previewPalette.textPrimary,
                  }}
                >
                  <div>
                    <p className="text-xs font-semibold">
                      Overlay Glassmorphism
                    </p>
                    <p
                      className="font-mono text-[11px]"
                      style={{ color: previewPalette.textSecondary }}
                    >
                      {surfaces.useGlassBlur
                        ? `backdrop-filter: blur(${surfaces.blurIntensityPx}px)`
                        : "Desenfoque desactivado (sólido)"}
                    </p>
                  </div>
                  <span
                    className="px-2 py-0.5 font-mono text-[10px] font-semibold"
                    style={{
                      borderRadius: `${surfaces.borderRadiusSm}px`,
                      backgroundColor: `${previewPalette.primary}25`,
                      color: previewPalette.primary,
                    }}
                  >
                    SM {surfaces.borderRadiusSm}px
                  </span>
                </div>

                {/* 2. Elevated Card + Button + SM Chip */}
                <div
                  className="relative z-10 mb-5 p-4 transition-all"
                  style={{
                    backgroundColor: previewPalette.surface,
                    color: previewPalette.textPrimary,
                    borderRadius: `${surfaces.borderRadiusLg}px`,
                    ...elevationCss,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">
                      Tarjeta de Superficie (LG {surfaces.borderRadiusLg}px)
                    </span>
                    <span
                      className="px-2 py-0.5 text-[10px] font-semibold"
                      style={{
                        borderRadius: `${surfaces.borderRadiusSm}px`,
                        backgroundColor: `${previewPalette.success}22`,
                        color: previewPalette.success,
                      }}
                    >
                      Activo
                    </span>
                  </div>

                  <p
                    className="mt-1.5 text-xs leading-relaxed"
                    style={{ color: previewPalette.textSecondary }}
                  >
                    Elevación configurada en modo{" "}
                    <strong style={{ color: previewPalette.textPrimary }}>
                      {surfaces.elevationStyle}
                    </strong>
                    .
                  </p>

                  <div className="mt-3.5 flex items-center gap-2">
                    <button
                      type="button"
                      className="px-3.5 py-2 text-xs font-semibold transition-all"
                      style={{
                        borderRadius: `${surfaces.borderRadiusMd}px`,
                        backgroundColor: previewPalette.primary,
                        color: previewPalette.primaryForeground,
                      }}
                    >
                      Botón MD ({surfaces.borderRadiusMd}px)
                    </button>
                    <button
                      type="button"
                      className="px-3 py-2 text-xs font-medium"
                      style={{
                        borderRadius: `${surfaces.borderRadiusMd}px`,
                        border: `1px solid ${previewPalette.border}`,
                        backgroundColor: previewPalette.surfaceElevated,
                        color: previewPalette.textPrimary,
                      }}
                    >
                      Secundario
                    </button>
                  </div>
                </div>

                {/* 3. Bottom Sheet Handle Preview */}
                <div
                  className="relative z-10 px-4 pt-3 pb-4 transition-all"
                  style={{
                    backgroundColor: previewPalette.surfaceElevated,
                    color: previewPalette.textPrimary,
                    borderTopLeftRadius: `${surfaces.borderRadiusSheet}px`,
                    borderTopRightRadius: `${surfaces.borderRadiusSheet}px`,
                    ...elevationCss,
                    borderBottom: "none",
                  }}
                >
                  <div
                    className="mx-auto mb-3 h-1 w-10 rounded-[2px] opacity-50"
                    style={{ backgroundColor: previewPalette.textSecondary }}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold">
                        Bottom Sheet Deslizable
                      </p>
                      <p
                        className="text-[11px]"
                        style={{ color: previewPalette.textSecondary }}
                      >
                        Radio superior aplicado: {surfaces.borderRadiusSheet}px
                      </p>
                    </div>
                    <span
                      className="px-2 py-0.5 font-mono text-[10px]"
                      style={{
                        borderRadius: `${surfaces.borderRadiusSm}px`,
                        backgroundColor: previewPalette.surface,
                        border: `1px solid ${previewPalette.border}`,
                      }}
                    >
                      Sheet {surfaces.borderRadiusSheet}px
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
