import {
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Type,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  FieldLabel,
  SectionCard,
  StudioInput,
  StudioSelect,
  StudioTextarea,
} from "../../components/ui/StudioPrimitives.tsx";
import type { BrandIdentity, TypographySystem } from "../../types/design.ts";
import {
  CURATED_BODY_FONTS,
  CURATED_HEADING_FONTS,
  CURATED_MONO_FONTS,
  HEADING_WEIGHT_OPTIONS,
  SCALE_RATIO_OPTIONS,
  buildGoogleFontStylesheetUrl,
  computeTypeScaleSteps,
  type FontOption,
} from "./brandUtils.ts";

export interface TypographyPanelProps {
  brand: BrandIdentity;
  onUpdateTypography: (patch: Partial<TypographySystem>) => void;
}

const GOOGLE_FONT_LINK_ID = "studio-dynamic-google-fonts";

const SAMPLE_PRICES: readonly string[] = [
  "$14.850,00",
  "$11.118,15",
  "$28.904,80",
  "$17.421,10",
  "$39.888,95",
];

function formatCountdownSeconds(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60)
    .toString()
    .padStart(2, "0");
  const secs = (safe % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

interface FontPickerFieldProps {
  id: string;
  label: string;
  hint: string;
  value: string;
  options: readonly FontOption[];
  placeholder: string;
  onChange: (nextFont: string) => void;
}

function FontPickerField({
  id,
  label,
  hint,
  value,
  options,
  placeholder,
  onChange,
}: FontPickerFieldProps) {
  const isCurated = options.some(
    (opt) => opt.name.toLowerCase() === value.trim().toLowerCase(),
  );
  const selectValue = isCurated
    ? options.find(
        (opt) => opt.name.toLowerCase() === value.trim().toLowerCase(),
      )?.name ?? "__custom__"
    : "__custom__";

  return (
    <div className="rounded-xl border border-[#232a3a] bg-[#0b0d12] p-4">
      <FieldLabel htmlFor={`${id}-select`} label={label} hint={hint} />

      <div className="space-y-2.5">
        <StudioSelect
          id={`${id}-select`}
          value={selectValue}
          onChange={(event) => {
            if (event.target.value !== "__custom__") {
              onChange(event.target.value);
            }
          }}
        >
          {options.map((opt) => (
            <option key={opt.name} value={opt.name}>
              {opt.name} — {opt.category}
            </option>
          ))}
          <option value="__custom__">
            Personalizada (Google Fonts / sistema)
          </option>
        </StudioSelect>

        <div>
          <label
            htmlFor={`${id}-custom`}
            className="mb-1 block text-[11px] font-medium text-slate-400"
          >
            Nombre exacto de fuente (editable)
          </label>
          <StudioInput
            id={`${id}-custom`}
            type="text"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder}
            className="py-2 text-xs"
          />
        </div>
      </div>
    </div>
  );
}

export function TypographyPanel({
  brand,
  onUpdateTypography,
}: TypographyPanelProps) {
  const { typography } = brand;
  const [isTickerRunning, setIsTickerRunning] = useState(true);
  const [tickCount, setTickCount] = useState(0);

  // Dynamically inject/update Google Fonts stylesheet in document.head
  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }

    const timer = window.setTimeout(() => {
      const url = buildGoogleFontStylesheetUrl([
        typography.headingFont,
        typography.bodyFont,
        typography.monoFont,
      ]);

      const existing = document.getElementById(
        GOOGLE_FONT_LINK_ID,
      ) as HTMLLinkElement | null;

      if (!url) {
        existing?.remove();
        return;
      }

      if (existing) {
        if (existing.href !== url) {
          existing.href = url;
        }
      } else {
        const link = document.createElement("link");
        link.id = GOOGLE_FONT_LINK_ID;
        link.rel = "stylesheet";
        link.href = url;
        document.head.appendChild(link);
      }
    }, 220);

    return () => window.clearTimeout(timer);
  }, [typography.headingFont, typography.bodyFont, typography.monoFont]);

  // Live ticker for interactive tabular-nums demonstration (starts at 04:12 = 252s)
  useEffect(() => {
    if (!isTickerRunning) {
      return;
    }
    const interval = window.setInterval(() => {
      setTickCount((prev) => prev + 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isTickerRunning]);

  const scaleSteps = computeTypeScaleSteps(
    typography.baseSizePx,
    typography.scaleRatio,
  );

  const currentEtaSeconds = 252 - (tickCount % 253);
  const currentPrice =
    SAMPLE_PRICES[tickCount % SAMPLE_PRICES.length] ?? "$14.850,00";

  const headingFontStack = `"${typography.headingFont || "Plus Jakarta Sans"}", system-ui, sans-serif`;
  const bodyFontStack = `"${typography.bodyFont || "Inter"}", system-ui, sans-serif`;
  const monoFontStack = `"${typography.monoFont || "JetBrains Mono"}", ui-monospace, monospace`;

  const hasKnownScaleRatio = SCALE_RATIO_OPTIONS.some(
    (opt) => Math.abs(opt.value - typography.scaleRatio) < 0.001,
  );

  return (
    <div className="space-y-6">
      {/* Section 1: Font Families */}
      <SectionCard
        title="Familias Tipográficas (Google Fonts)"
        description="Elige tipografías curadas o escribe cualquier familia de Google Fonts para cargarla en vivo en el estudio."
        badge={
          <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300">
            <Type className="h-3 w-3" aria-hidden="true" />
            Carga en vivo
          </span>
        }
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <FontPickerField
            id="font-heading"
            label="Titulares (Heading)"
            hint="Encabezados principales, héroes y títulos de sección."
            value={typography.headingFont}
            options={CURATED_HEADING_FONTS}
            placeholder="Ej. Playfair Display"
            onChange={(headingFont) => onUpdateTypography({ headingFont })}
          />

          <FontPickerField
            id="font-body"
            label="Cuerpo e Interfaz (Body)"
            hint="Párrafos, formularios, etiquetas y microcopy."
            value={typography.bodyFont}
            options={CURATED_BODY_FONTS}
            placeholder="Ej. Inter"
            onChange={(bodyFont) => onUpdateTypography({ bodyFont })}
          />

          <FontPickerField
            id="font-mono"
            label="Monoespaciada (Mono)"
            hint="Tokens técnicos, códigos, importes y registros."
            value={typography.monoFont}
            options={CURATED_MONO_FONTS}
            placeholder="Ej. JetBrains Mono"
            onChange={(monoFont) => onUpdateTypography({ monoFont })}
          />
        </div>
      </SectionCard>

      {/* Section 2: Modular Scale Parameters & Tabular Nums */}
      <SectionCard
        title="Parámetros de Escala y Lectura"
        description="Calibra tamaño base, proporción modular, peso de titulares, interlineado y comportamiento numérico."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Base Size */}
          <div className="rounded-xl border border-[#232a3a] bg-[#0b0d12] p-4">
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="type-base-size"
                className="text-xs font-medium text-slate-200"
              >
                Tamaño base
              </label>
              <span className="font-mono text-xs tabular-nums text-indigo-300">
                {typography.baseSizePx}px
              </span>
            </div>
            <input
              id="type-base-size"
              type="range"
              min={12}
              max={22}
              step={1}
              value={typography.baseSizePx}
              onChange={(event) =>
                onUpdateTypography({ baseSizePx: Number(event.target.value) })
              }
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#1c2230] accent-indigo-500"
            />
            <div className="mt-2 flex justify-between text-[11px] text-slate-500">
              <span>12px</span>
              <span>16px estándar</span>
              <span>22px</span>
            </div>
          </div>

          {/* Scale Ratio */}
          <div className="rounded-xl border border-[#232a3a] bg-[#0b0d12] p-4">
            <FieldLabel
              htmlFor="type-scale-ratio"
              label="Ratio de escala"
              hint="Proporción geométrica entre niveles."
            />
            <StudioSelect
              id="type-scale-ratio"
              value={String(typography.scaleRatio)}
              onChange={(event) =>
                onUpdateTypography({ scaleRatio: Number(event.target.value) })
              }
            >
              {SCALE_RATIO_OPTIONS.map((option) => (
                <option key={option.value} value={String(option.value)}>
                  {option.label}
                </option>
              ))}
              {!hasKnownScaleRatio ? (
                <option value={String(typography.scaleRatio)}>
                  {typography.scaleRatio} · Personalizado
                </option>
              ) : null}
            </StudioSelect>
          </div>

          {/* Heading Weight */}
          <div className="rounded-xl border border-[#232a3a] bg-[#0b0d12] p-4">
            <FieldLabel
              htmlFor="type-heading-weight"
              label="Peso de titulares"
              hint="Grosor aplicado a H1, H2 y H3."
            />
            <StudioSelect
              id="type-heading-weight"
              value={String(typography.headingWeight)}
              onChange={(event) =>
                onUpdateTypography({
                  headingWeight: Number(event.target.value),
                })
              }
            >
              {HEADING_WEIGHT_OPTIONS.map((option) => (
                <option key={option.value} value={String(option.value)}>
                  {option.label}
                </option>
              ))}
            </StudioSelect>
          </div>

          {/* Body Line Height */}
          <div className="rounded-xl border border-[#232a3a] bg-[#0b0d12] p-4">
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="type-line-height"
                className="text-xs font-medium text-slate-200"
              >
                Interlineado de cuerpo
              </label>
              <span className="font-mono text-xs tabular-nums text-indigo-300">
                {typography.bodyLineHeight.toFixed(2)}
              </span>
            </div>
            <input
              id="type-line-height"
              type="range"
              min={1.3}
              max={1.85}
              step={0.05}
              value={typography.bodyLineHeight}
              onChange={(event) =>
                onUpdateTypography({
                  bodyLineHeight: Number(event.target.value),
                })
              }
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#1c2230] accent-indigo-500"
            />
            <div className="mt-2 flex justify-between text-[11px] text-slate-500">
              <span>1.30 compacto</span>
              <span>1.55</span>
              <span>1.85 amplio</span>
            </div>
          </div>
        </div>

        {/* Tabular Nums Toggle + Notes */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-[#232a3a] bg-[#0b0d12] p-4 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold text-slate-100">
                Números Tabulares (<code>tabular-nums</code>)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Alinea cifras de mismo ancho para evitar saltos horizontales en
                precios, tablas y temporizadores en vivo.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={typography.useTabularNums}
              aria-label="Activar números tabulares"
              onClick={() =>
                onUpdateTypography({
                  useTabularNums: !typography.useTabularNums,
                })
              }
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                typography.useTabularNums
                  ? "border-indigo-400 bg-indigo-500"
                  : "border-[#334155] bg-[#1c2230]"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  typography.useTabularNums ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          <div className="lg:col-span-7">
            <FieldLabel
              htmlFor="type-notes"
              label="Notas tipográficas y tracking"
              hint="Lineamientos de espaciado entre letras, truncado o uso de fuente monoespaciada."
            />
            <StudioTextarea
              id="type-notes"
              rows={2}
              value={typography.notes}
              onChange={(event) =>
                onUpdateTypography({ notes: event.target.value })
              }
              placeholder="Ej. Usar tracking -0.02em en titulares H1/H2 y fuente mono solo en códigos y métricas."
            />
          </div>
        </div>
      </SectionCard>

      {/* Section 3: Live Type Scale Specimen + Tabular Numbers Live Ticker */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Live Type Scale Specimen */}
        <SectionCard
          title="Espécimen de Escala Tipográfica"
          description="Renderizado en tiempo real con tus familias, pesos, interlineado y proporción modular."
          className="xl:col-span-7"
        >
          <div className="space-y-4">
            {scaleSteps.map((step) => (
              <div
                key={step.id}
                className="rounded-xl border border-[#232a3a] bg-[#0b0d12] p-4"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#232a3a]/70 pb-2">
                  <span className="text-xs font-semibold text-indigo-300">
                    {step.label}
                  </span>
                  <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums text-slate-400">
                    <span>--text-{step.token}</span>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-200">{step.px}px</span>
                    <span className="text-slate-600">·</span>
                    <span>{step.rem}rem</span>
                  </div>
                </div>

                <p
                  className="break-words text-slate-100"
                  style={{
                    fontFamily: step.isHeading
                      ? headingFontStack
                      : bodyFontStack,
                    fontSize: `${step.px}px`,
                    fontWeight: step.isHeading
                      ? typography.headingWeight
                      : 400,
                    lineHeight: step.isHeading
                      ? 1.18
                      : typography.bodyLineHeight,
                    letterSpacing: step.isHeading ? "-0.02em" : "0em",
                  }}
                >
                  {step.sampleText}
                </p>
              </div>
            ))}

            {/* Mono Specimen */}
            <div className="rounded-xl border border-[#232a3a] bg-[#0b0d12] p-4">
              <div className="mb-2 flex items-center justify-between border-b border-[#232a3a]/70 pb-2">
                <span className="text-xs font-semibold text-sky-300">
                  Muestra Monoespaciada ({typography.monoFont || "JetBrains Mono"})
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  --font-mono
                </span>
              </div>
              <p
                className="text-sm text-slate-200"
                style={{ fontFamily: monoFontStack }}
              >
                ORD-8492 · 04:12 ETA · #C8A45D · 14.850,00 ARS
              </p>
            </div>
          </div>
        </SectionCard>

        {/* Interactive Tabular Numbers Live Ticker */}
        <SectionCard
          title="Demo en Vivo: Cifras Tabulares"
          description="Observa cómo cambian de posición los dígitos al alternar tabular-nums mientras cambian precios y temporizador."
          className="xl:col-span-5"
          badge={
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                typography.useTabularNums
                  ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                  : "border-amber-500/35 bg-amber-500/15 text-amber-300"
              }`}
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {typography.useTabularNums ? "Tabular activo" : "Proporcional"}
            </span>
          }
          action={
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsTickerRunning((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#232a3a] bg-[#0b0d12] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-indigo-500/40"
              >
                {isTickerRunning ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    Pausar
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    Reanudar
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setTickCount(0)}
                aria-label="Reiniciar contador"
                className="inline-flex items-center justify-center rounded-lg border border-[#232a3a] bg-[#0b0d12] p-1.5 text-slate-400 transition-colors hover:text-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          }
        >
          <div className="space-y-4">
            {/* Quick Interactive Toggle inside the preview */}
            <div className="flex items-center justify-between rounded-xl border border-[#232a3a] bg-[#0b0d12] px-3.5 py-2.5">
              <span className="text-xs text-slate-300">
                Modo de cifras aplicado ahora:
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdateTypography({
                    useTabularNums: !typography.useTabularNums,
                  })
                }
                className="rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-indigo-200 transition-colors hover:bg-indigo-500/25"
              >
                {typography.useTabularNums
                  ? "tabular-nums (ON)"
                  : "proportional-nums (OFF)"}
              </button>
            </div>

            {/* Price Ticker Card */}
            <div className="rounded-xl border border-[#232a3a] bg-[#0b0d12] p-4">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-slate-400">
                <span>Tarifa / Saldo dinámico</span>
                <span>Fuente: {typography.bodyFont || "Inter"}</span>
              </div>

              <div className="mt-3 flex items-baseline justify-between gap-2 border-l-2 border-indigo-500 pl-3">
                <span className="text-xs text-slate-400">Importe total</span>
                <span
                  className="text-3xl font-bold tracking-tight text-slate-100"
                  style={{
                    fontFamily: bodyFontStack,
                    fontVariantNumeric: typography.useTabularNums
                      ? "tabular-nums"
                      : "proportional-nums",
                  }}
                >
                  {currentPrice}
                </span>
              </div>
            </div>

            {/* Live ETA Countdown Card */}
            <div className="rounded-xl border border-[#232a3a] bg-[#0b0d12] p-4">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-slate-400">
                <span>Temporizador / ETA en vivo</span>
                <span>1 seg / tick</span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-l-2 border-emerald-400 pl-3">
                <div>
                  <p className="text-xs font-medium text-slate-200">
                    Llegada estimada
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {typography.useTabularNums
                      ? "Ancho fijo: los dígitos no vibran."
                      : "Ancho variable: el texto se desplaza."}
                  </p>
                </div>
                <span
                  className="rounded-lg border border-[#232a3a] bg-[#131720] px-3 py-1.5 text-2xl font-semibold text-emerald-300"
                  style={{
                    fontFamily: bodyFontStack,
                    fontVariantNumeric: typography.useTabularNums
                      ? "tabular-nums"
                      : "proportional-nums",
                  }}
                >
                  {formatCountdownSeconds(currentEtaSeconds)}
                </span>
              </div>
            </div>

            {/* Direct Side-by-Side Micro Comparison */}
            <div className="rounded-xl border border-[#232a3a] bg-[#10141d] p-3.5 text-xs">
              <p className="mb-2 font-medium text-slate-300">
                Comparación rápida de alineación vertical:
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-[#232a3a] bg-[#0b0d12] p-2.5">
                  <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                    Con tabular-nums
                  </span>
                  <div
                    className="space-y-0.5 text-right text-sm text-slate-100"
                    style={{
                      fontFamily: bodyFontStack,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    <div>11.111,11</div>
                    <div>88.888,88</div>
                  </div>
                </div>
                <div className="rounded-lg border border-[#232a3a] bg-[#0b0d12] p-2.5">
                  <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                    Sin tabular-nums
                  </span>
                  <div
                    className="space-y-0.5 text-right text-sm text-slate-100"
                    style={{
                      fontFamily: bodyFontStack,
                      fontVariantNumeric: "proportional-nums",
                    }}
                  >
                    <div>11.111,11</div>
                    <div>88.888,88</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
