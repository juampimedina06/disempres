import {
  Bell,
  Camera,
  Check,
  Compass,
  CreditCard,
  MapPin,
  PenTool,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  FieldLabel,
  SectionCard,
  StudioTextarea,
} from "../../components/ui/StudioPrimitives.tsx";
import type {
  BrandIdentity,
  IconStyle,
  IconographySystem,
} from "../../types/design.ts";
import {
  ICON_STYLE_OPTIONS,
  VISUAL_MEDIUM_OPTIONS,
} from "./brandUtils.ts";

export interface IconographyPanelProps {
  brand: BrandIdentity;
  onUpdateIconography: (patch: Partial<IconographySystem>) => void;
}

const PREVIEW_ICONS = [
  { name: "Explorar", Icon: Compass },
  { name: "Ubicación", Icon: MapPin },
  { name: "Pagos", Icon: CreditCard },
  { name: "Alertas", Icon: Bell },
  { name: "Seguridad", Icon: ShieldCheck },
  { name: "Destacado", Icon: Sparkles },
] as const;

function renderStylePreviewIcon(
  style: IconStyle,
  strokeWidth: number,
  IconComponent: typeof Compass,
  accentHex: string,
) {
  if (style === "solid") {
    return (
      <div
        className="flex h-8 w-8 items-center justify-center rounded-[4px]"
        style={{ backgroundColor: accentHex, color: "#0B0D12" }}
      >
        <IconComponent
          className="h-4 w-4"
          strokeWidth={Math.max(2, strokeWidth)}
          fill="currentColor"
          fillOpacity={0.22}
          aria-hidden="true"
        />
      </div>
    );
  }

  if (style === "duotone") {
    return (
      <div
        className="flex h-8 w-8 items-center justify-center rounded-[4px] border"
        style={{
          borderColor: `${accentHex}55`,
          backgroundColor: `${accentHex}1F`,
          color: accentHex,
        }}
      >
        <IconComponent
          className="h-4 w-4"
          strokeWidth={strokeWidth}
          fill={accentHex}
          fillOpacity={0.26}
          aria-hidden="true"
        />
      </div>
    );
  }

  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-white/[0.12] bg-white/[0.04] text-zinc-200">
      <IconComponent
        className="h-4 w-4"
        strokeWidth={strokeWidth}
        aria-hidden="true"
      />
    </div>
  );
}

export function IconographyPanel({
  brand,
  onUpdateIconography,
}: IconographyPanelProps) {
  const { iconography, colors } = brand;
  const activeAccent =
    colors.defaultTheme === "light" ? colors.light.primary : colors.dark.primary;

  return (
    <div>
      {/* Section 1: Icon Style Cards & Live Stroke Preview */}
      <SectionCard
        title="Sistema de Iconografía"
        description="Elige la familia de trazo y ajusta el grosor exacto con previsualización directa de iconos."
        badge={
          <span className="inline-flex items-center gap-1 rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] tabular-nums text-zinc-300">
            <PenTool className="h-3 w-3 text-zinc-400" aria-hidden="true" />
            {iconography.strokeWidthPx}px trazo
          </span>
        }
      >
        {/* 4 Icon Style Toggles */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ICON_STYLE_OPTIONS.map((option) => {
            const selected = iconography.style === option.value;
            const cardStroke = selected
              ? iconography.strokeWidthPx
              : option.recommendedStroke;

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  onUpdateIconography({
                    style: option.value,
                    strokeWidthPx: option.recommendedStroke,
                  })
                }
                className={`flex flex-col justify-between rounded-[4px] border p-4 text-left transition-all ${
                  selected
                    ? "liquid-glass-subtle border-white/35 bg-white/[0.10] text-white"
                    : "border-white/[0.08] bg-white/[0.015] hover:border-white/[0.18]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-100">
                      {option.label}
                    </span>
                    <div
                      className={`flex h-5 w-5 items-center justify-center rounded-[3px] border ${
                        selected
                          ? "border-white/40 bg-white text-zinc-950"
                          : "border-white/[0.14] bg-transparent text-transparent"
                      }`}
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </div>
                  </div>

                  {/* Mini 3-icon preview inside toggle */}
                  <div className="mt-3 flex items-center gap-2">
                    {renderStylePreviewIcon(
                      option.value,
                      cardStroke,
                      Compass,
                      activeAccent,
                    )}
                    {renderStylePreviewIcon(
                      option.value,
                      cardStroke,
                      Bell,
                      activeAccent,
                    )}
                    {renderStylePreviewIcon(
                      option.value,
                      cardStroke,
                      ShieldCheck,
                      activeAccent,
                    )}
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                    {option.description}
                  </p>
                </div>

                <div className="mt-3 border-t border-white/[0.08] pt-2 font-mono text-[11px] tabular-nums text-zinc-400">
                  Trazo: {cardStroke}px
                </div>
              </button>
            );
          })}
        </div>

        {/* Stroke Width Slider (de-carded) + Live Full Showcase (Liquid Glass Subtle) */}
        <div className="mt-6 grid grid-cols-1 gap-6 border-t border-white/[0.08] pt-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="icon-stroke-width"
                className="text-xs font-semibold text-zinc-100"
              >
                Grosor de trazo (stroke-width)
              </label>
              <span className="font-mono text-xs tabular-nums text-zinc-100">
                {iconography.strokeWidthPx.toFixed(2)}px
              </span>
            </div>

            <input
              id="icon-stroke-width"
              type="range"
              min={1}
              max={2.5}
              step={0.25}
              value={iconography.strokeWidthPx}
              onChange={(event) =>
                onUpdateIconography({
                  strokeWidthPx: Number(event.target.value),
                })
              }
              className="h-1.5 w-full cursor-pointer appearance-none rounded-[2px] bg-white/[0.12] accent-white"
            />

            <div className="mt-2 flex justify-between text-[11px] text-zinc-500">
              <span>1.00px fino</span>
              <span>1.75px</span>
              <span>2.50px robusto</span>
            </div>
          </div>

          <div className="liquid-glass-subtle rounded-[6px] p-4 lg:col-span-7">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-zinc-200">
                Muestrario en vivo (Lucide React)
              </span>
              <span className="font-mono text-[11px] text-zinc-400">
                estilo: {iconography.style} · {iconography.strokeWidthPx}px
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
              {PREVIEW_ICONS.map(({ name, Icon }) => (
                <div
                  key={name}
                  className="flex flex-col items-center gap-2 rounded-[4px] border border-white/[0.08] bg-white/[0.02] px-2 py-3 text-center"
                >
                  {renderStylePreviewIcon(
                    iconography.style,
                    iconography.strokeWidthPx,
                    Icon,
                    activeAccent,
                  )}
                  <span className="text-[11px] text-zinc-400">{name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Section 2: Visual Medium, Map Styling & Imagery Guidelines */}
      <SectionCard
        title="Medio Visual, Fotografía y Mapas"
        description="Define el lenguaje de imágenes, ilustraciones o dirección geoespacial que acompaña a la interfaz."
        badge={
          <span className="inline-flex items-center gap-1 rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-zinc-300">
            <Camera className="h-3 w-3 text-zinc-400" aria-hidden="true" />
            Dirección de arte
          </span>
        }
      >
        <FieldLabel
          label="Medio visual predominante"
          hint="Recurso gráfico principal para estados vacíos, héroes y comunicación de marca."
        />
        <div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {VISUAL_MEDIUM_OPTIONS.map((option) => {
            const selected = iconography.visualMedium === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  onUpdateIconography({ visualMedium: option.value })
                }
                className={`flex flex-col justify-between rounded-[4px] border p-3.5 text-left transition-all ${
                  selected
                    ? "liquid-glass-subtle border-white/35 bg-white/[0.10] text-white"
                    : "border-white/[0.08] bg-white/[0.015] hover:border-white/[0.18]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-100">
                      {option.label}
                    </span>
                    <div
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] border ${
                        selected
                          ? "border-white/40 bg-white text-zinc-950"
                          : "border-white/[0.14] bg-transparent text-transparent"
                      }`}
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </div>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div>
            <FieldLabel
              htmlFor="iconography-imagery-guidelines"
              label="Directrices de imaginería y fotografía"
              required
              hint="Iluminación, temperatura de color, encuadre, tratamiento de fondo y tono humano."
            />
            <StudioTextarea
              id="iconography-imagery-guidelines"
              rows={4}
              value={iconography.imageryGuidelines}
              onChange={(event) =>
                onUpdateIconography({ imageryGuidelines: event.target.value })
              }
              placeholder="Ej. Fotografía nítida con luz natural suave, paleta desaturada y sujetos en contexto real sin poses artificiales..."
            />
          </div>

          <div>
            <FieldLabel
              htmlFor="iconography-map-notes"
              label="Estilo de mapas y visualización espacial"
              hint="Si el producto incluye mapas, rutas o diagramas, define contraste de calles, pines y rutas."
            />
            <StudioTextarea
              id="iconography-map-notes"
              rows={4}
              value={iconography.mapStyleNotes}
              onChange={(event) =>
                onUpdateIconography({ mapStyleNotes: event.target.value })
              }
              placeholder="Ej. Mapa base en grafito desaturado sin etiquetas comerciales redundantes; ruta activa en color primario..."
            />
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
