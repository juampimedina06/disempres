import {
  AlertCircle,
  Eye,
  Image as ImageIcon,
  Maximize2,
  ShieldAlert,
  Trash2,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import {
  FieldLabel,
  SectionCard,
  StudioInput,
  StudioTextarea,
} from "../../components/ui/StudioPrimitives.tsx";
import type { BrandIdentity, LogoSystem } from "../../types/design.ts";
import { validateLogoFile } from "./brandUtils.ts";

export interface LogoIdentityPanelProps {
  projectName: string;
  brand: BrandIdentity;
  onUpdateLogo: (patch: Partial<LogoSystem>) => void;
}

type MarkSlot = "primary" | "isotype";

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return "DS";
  }
  if (words.length === 1) {
    return (words[0] ?? "DS").slice(0, 2).toUpperCase();
  }
  return `${words[0]?.[0] ?? ""}${words[1]?.[0] ?? ""}`.toUpperCase();
}

export function LogoIdentityPanel({
  projectName,
  brand,
  onUpdateLogo,
}: LogoIdentityPanelProps) {
  const { logo, colors } = brand;
  const [activePreviewMark, setActivePreviewMark] = useState<MarkSlot>("primary");
  const [showClearSpaceGuide, setShowClearSpaceGuide] = useState(true);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [monoInvert, setMonoInvert] = useState<"dark-ink" | "light-ink">(
    "dark-ink",
  );

  const primaryInputRef = useRef<HTMLInputElement | null>(null);
  const isotypeInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileSelection = (slot: MarkSlot, file: File | undefined) => {
    if (!file) {
      return;
    }

    const validation = validateLogoFile(file);
    if (!validation.ok) {
      setUploadError(validation.error);
      return;
    }

    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onUpdateLogo(
          slot === "primary"
            ? { primaryDataUrl: reader.result }
            : { isotypeDataUrl: reader.result },
        );
        setActivePreviewMark(slot);
      }
    };
    reader.onerror = () => {
      setUploadError(
        "No se pudo leer el archivo seleccionado. Inténtalo con otro SVG o PNG.",
      );
    };
    reader.readAsDataURL(file);
  };

  const activeDataUrl =
    activePreviewMark === "primary" ? logo.primaryDataUrl : logo.isotypeDataUrl;
  const activeLabel =
    activePreviewMark === "primary"
      ? logo.primaryLabel || projectName || "Logotipo principal"
      : logo.isotypeLabel || getInitials(projectName);
  const initials = getInitials(projectName);

  const renderMarkArtwork = (variant: "light" | "dark" | "mono") => {
    const isMonoDarkInk = monoInvert === "dark-ink";
    const filterStyle =
      variant === "mono"
        ? isMonoDarkInk
          ? "grayscale(100%) brightness(0.15) contrast(1.8)"
          : "grayscale(100%) brightness(0) invert(1)"
        : undefined;

    const textColor =
      variant === "light"
        ? colors.light.textPrimary
        : variant === "dark"
          ? colors.dark.textPrimary
          : isMonoDarkInk
            ? "#0F172A"
            : "#FFFFFF";

    const accentColor =
      variant === "light"
        ? colors.light.primary
        : variant === "dark"
          ? colors.dark.primary
          : textColor;

    const content = activeDataUrl ? (
      <img
        src={activeDataUrl}
        alt={activeLabel}
        className="max-h-16 max-w-[180px] object-contain transition-all"
        style={{ filter: filterStyle }}
      />
    ) : (
      <div className="flex items-center gap-2.5 select-none">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-[4px] border font-bold tracking-tight"
          style={{
            borderColor: accentColor,
            color: accentColor,
            backgroundColor:
              variant === "mono" ? "transparent" : `${accentColor}16`,
          }}
        >
          {initials}
        </div>
        {activePreviewMark === "primary" ? (
          <div className="text-left">
            <div
              className="text-sm font-bold tracking-tight"
              style={{ color: textColor }}
            >
              {projectName || "Marca"}
            </div>
            <div
              className="text-[10px] uppercase tracking-widest opacity-70"
              style={{ color: textColor }}
            >
              Muestra conceptual
            </div>
          </div>
        ) : null}
      </div>
    );

    const isLightBackdrop =
      variant === "light" || (variant === "mono" && isMonoDarkInk);

    return (
      <div
        className={`relative inline-flex items-center justify-center transition-all ${
          showClearSpaceGuide
            ? isLightBackdrop
              ? "border border-dashed border-zinc-900/40 p-4"
              : "border border-dashed border-white/45 p-4"
            : "p-2"
        }`}
      >
        {showClearSpaceGuide ? (
          <span
            className={`pointer-events-none absolute -top-2.5 right-1 rounded-[2px] px-1.5 py-0.5 font-mono text-[9px] font-semibold ${
              isLightBackdrop
                ? "bg-zinc-900 text-white"
                : "bg-white text-zinc-950"
            }`}
          >
            x
          </span>
        ) : null}
        {content}
      </div>
    );
  };

  return (
    <div>
      {/* Section 1: Labels & Asset Uploaders */}
      <SectionCard
        title="Activos de Logotipo e Isotipo"
        description="Sube archivos SVG o PNG para previsualizarlos sobre fondos reales y documentar las etiquetas oficiales."
        badge={
          <span className="inline-flex items-center gap-1 rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-zinc-300">
            <ImageIcon className="h-3 w-3 text-zinc-400" aria-hidden="true" />
            SVG / PNG local
          </span>
        }
      >
        {uploadError ? (
          <div
            role="alert"
            className="mb-5 flex items-center gap-2 rounded-[4px] border border-rose-400/35 bg-rose-400/10 px-3.5 py-2.5 text-xs text-rose-200"
          >
            <AlertCircle
              className="h-4 w-4 shrink-0 text-rose-400"
              aria-hidden="true"
            />
            <span>{uploadError}</span>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Primary Logo Column */}
          <div>
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-white/[0.08] pb-2.5">
              <h3 className="text-sm font-semibold text-zinc-100">
                Logotipo Principal
              </h3>
              {logo.primaryDataUrl ? (
                <button
                  type="button"
                  onClick={() => onUpdateLogo({ primaryDataUrl: "" })}
                  className="inline-flex items-center gap-1 rounded-[4px] border border-white/[0.10] px-2 py-1 text-[11px] text-zinc-400 transition-colors hover:border-rose-400/35 hover:bg-rose-400/10 hover:text-rose-300"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  Quitar archivo
                </button>
              ) : null}
            </div>

            <div className="mb-4">
              <FieldLabel
                htmlFor="logo-primary-label"
                label="Nombre / variante principal"
                hint="Ej. Logotipo horizontal en tinta principal"
              />
              <StudioInput
                id="logo-primary-label"
                type="text"
                value={logo.primaryLabel}
                onChange={(event) =>
                  onUpdateLogo({ primaryLabel: event.target.value })
                }
                placeholder="Ej. Marca — Logotipo Horizontal"
              />
            </div>

            <input
              ref={primaryInputRef}
              type="file"
              accept=".svg,.png,image/svg+xml,image/png"
              className="hidden"
              onChange={(event) => {
                handleFileSelection("primary", event.target.files?.[0]);
                event.target.value = "";
              }}
            />

            <button
              type="button"
              onClick={() => primaryInputRef.current?.click()}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                handleFileSelection("primary", event.dataTransfer.files?.[0]);
              }}
              className="flex w-full flex-col items-center justify-center gap-2 rounded-[4px] border border-dashed border-white/[0.16] bg-white/[0.02] px-4 py-5 text-center transition-colors hover:border-white/35 hover:bg-white/[0.04]"
            >
              {logo.primaryDataUrl ? (
                <img
                  src={logo.primaryDataUrl}
                  alt={logo.primaryLabel || "Logotipo principal"}
                  className="max-h-14 max-w-[200px] object-contain"
                />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-white/[0.12] bg-white/[0.04] text-zinc-300">
                  <Upload className="h-4 w-4" aria-hidden="true" />
                </div>
              )}
              <div>
                <p className="text-xs font-medium text-zinc-200">
                  {logo.primaryDataUrl
                    ? "Reemplazar archivo de logotipo"
                    : "Subir logotipo principal (SVG o PNG)"}
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-400">
                  Haz clic o arrastra un archivo · Máximo 1.5 MB
                </p>
              </div>
            </button>
          </div>

          {/* Isotype / Monogram Column */}
          <div>
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-white/[0.08] pb-2.5">
              <h3 className="text-sm font-semibold text-zinc-100">
                Isotipo / Monograma
              </h3>
              {logo.isotypeDataUrl ? (
                <button
                  type="button"
                  onClick={() => onUpdateLogo({ isotypeDataUrl: "" })}
                  className="inline-flex items-center gap-1 rounded-[4px] border border-white/[0.10] px-2 py-1 text-[11px] text-zinc-400 transition-colors hover:border-rose-400/35 hover:bg-rose-400/10 hover:text-rose-300"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  Quitar archivo
                </button>
              ) : null}
            </div>

            <div className="mb-4">
              <FieldLabel
                htmlFor="logo-isotype-label"
                label="Nombre / variante de isotipo"
                hint="Ej. Símbolo cuadrado para favicon y avatar de app"
              />
              <StudioInput
                id="logo-isotype-label"
                type="text"
                value={logo.isotypeLabel}
                onChange={(event) =>
                  onUpdateLogo({ isotypeLabel: event.target.value })
                }
                placeholder="Ej. Marca — Monograma 1:1"
              />
            </div>

            <input
              ref={isotypeInputRef}
              type="file"
              accept=".svg,.png,image/svg+xml,image/png"
              className="hidden"
              onChange={(event) => {
                handleFileSelection("isotype", event.target.files?.[0]);
                event.target.value = "";
              }}
            />

            <button
              type="button"
              onClick={() => isotypeInputRef.current?.click()}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                handleFileSelection("isotype", event.dataTransfer.files?.[0]);
              }}
              className="flex w-full flex-col items-center justify-center gap-2 rounded-[4px] border border-dashed border-white/[0.16] bg-white/[0.02] px-4 py-5 text-center transition-colors hover:border-white/35 hover:bg-white/[0.04]"
            >
              {logo.isotypeDataUrl ? (
                <img
                  src={logo.isotypeDataUrl}
                  alt={logo.isotypeLabel || "Isotipo"}
                  className="max-h-14 max-w-[140px] object-contain"
                />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-white/[0.12] bg-white/[0.04] text-zinc-300">
                  <Upload className="h-4 w-4" aria-hidden="true" />
                </div>
              )}
              <div>
                <p className="text-xs font-medium text-zinc-200">
                  {logo.isotypeDataUrl
                    ? "Reemplazar archivo de isotipo"
                    : "Subir isotipo o monograma (SVG o PNG)"}
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-400">
                  Haz clic o arrastra un archivo · Máximo 1.5 MB
                </p>
              </div>
            </button>
          </div>
        </div>
      </SectionCard>

      {/* Section 2: 3-Backdrop Live Preview Stage */}
      <SectionCard
        title="Prueba de Contraste sobre Fondos"
        description="Verifica la lectura de la marca sobre fondo claro, fondo oscuro y versión monocromática."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="liquid-glass-subtle inline-flex rounded-[4px] p-0.5">
              <button
                type="button"
                onClick={() => setActivePreviewMark("primary")}
                className={`rounded-[3px] px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  activePreviewMark === "primary"
                    ? "bg-white/[0.14] text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Logotipo
              </button>
              <button
                type="button"
                onClick={() => setActivePreviewMark("isotype")}
                className={`rounded-[3px] px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  activePreviewMark === "isotype"
                    ? "bg-white/[0.14] text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Isotipo
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowClearSpaceGuide((prev) => !prev)}
              aria-pressed={showClearSpaceGuide}
              className={`inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                showClearSpaceGuide
                  ? "border-white/35 bg-white/[0.10] text-white"
                  : "border-white/[0.10] bg-white/[0.02] text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              Área de respeto
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Light Backdrop */}
          <div className="liquid-glass-subtle overflow-hidden rounded-[6px]">
            <div
              className="flex min-h-[168px] items-center justify-center p-6"
              style={{ backgroundColor: colors.light.background }}
            >
              {renderMarkArtwork("light")}
            </div>
            <div className="flex items-center justify-between border-t border-white/[0.08] bg-white/[0.02] px-3.5 py-2.5">
              <span className="text-xs font-medium text-zinc-200">
                Fondo claro
              </span>
              <span className="font-mono text-[11px] text-zinc-400">
                {colors.light.background}
              </span>
            </div>
          </div>

          {/* Dark Backdrop */}
          <div className="liquid-glass-subtle overflow-hidden rounded-[6px]">
            <div
              className="flex min-h-[168px] items-center justify-center p-6"
              style={{ backgroundColor: colors.dark.background }}
            >
              {renderMarkArtwork("dark")}
            </div>
            <div className="flex items-center justify-between border-t border-white/[0.08] bg-white/[0.02] px-3.5 py-2.5">
              <span className="text-xs font-medium text-zinc-200">
                Fondo oscuro
              </span>
              <span className="font-mono text-[11px] text-zinc-400">
                {colors.dark.background}
              </span>
            </div>
          </div>

          {/* Monochrome Preview */}
          <div className="liquid-glass-subtle overflow-hidden rounded-[6px]">
            <div
              className="flex min-h-[168px] items-center justify-center p-6 transition-colors"
              style={{
                backgroundColor:
                  monoInvert === "dark-ink" ? "#F1F5F9" : "#0F172A",
              }}
            >
              {renderMarkArtwork("mono")}
            </div>
            <div className="flex items-center justify-between border-t border-white/[0.08] bg-white/[0.02] px-3.5 py-2">
              <span className="text-xs font-medium text-zinc-200">
                Versión monocromática
              </span>
              <button
                type="button"
                onClick={() =>
                  setMonoInvert((prev) =>
                    prev === "dark-ink" ? "light-ink" : "dark-ink",
                  )
                }
                className="liquid-glass-btn whitespace-nowrap px-2 py-0.5 text-[11px]"
              >
                {monoInvert === "dark-ink" ? "Tinta negra" : "Tinta blanca"}
              </button>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Section 3: Technical Logo Rules */}
      <SectionCard
        title="Reglas de Uso y Construcción"
        description="Especifica márgenes de seguridad, escala mínima legible, tratamiento monocromático y usos prohibidos."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="md:col-span-2">
            <FieldLabel
              htmlFor="logo-clear-space"
              label="Área de respeto (Clear space)"
              required
              hint="Distancia mínima libre de otros elementos alrededor del logotipo."
            />
            <StudioInput
              id="logo-clear-space"
              type="text"
              value={logo.clearSpaceRule}
              onChange={(event) =>
                onUpdateLogo({ clearSpaceRule: event.target.value })
              }
              placeholder="Ej. Margen equivalente a la altura del isotipo en los 4 lados"
            />
          </div>

          <div>
            <FieldLabel
              htmlFor="logo-min-size"
              label="Tamaño mínimo digital (px)"
              hint="Altura mínima para evitar pérdida de nitidez."
            />
            <div className="flex items-center gap-2">
              <StudioInput
                id="logo-min-size"
                type="number"
                min={12}
                max={200}
                value={logo.minSizePx}
                onChange={(event) =>
                  onUpdateLogo({
                    minSizePx: Math.max(8, Number(event.target.value) || 16),
                  })
                }
              />
              <span className="inline-flex shrink-0 items-center gap-1 rounded-[4px] border border-white/[0.10] bg-white/[0.03] px-3 py-2.5 font-mono text-xs tabular-nums text-zinc-300">
                <Maximize2
                  className="h-3.5 w-3.5 text-zinc-400"
                  aria-hidden="true"
                />
                {logo.minSizePx}px
              </span>
            </div>
          </div>

          <div className="md:col-span-3">
            <FieldLabel
              htmlFor="logo-monochrome-rule"
              label="Reglas para versión monocromática"
              required
              hint="Indica cuándo usar tinta sólida blanca, negra o versiones grabadas."
            />
            <StudioTextarea
              id="logo-monochrome-rule"
              rows={2}
              value={logo.monochromeRule}
              onChange={(event) =>
                onUpdateLogo({ monochromeRule: event.target.value })
              }
              placeholder="Ej. Usar blanco puro sobre fotografía oscura y negro carbón en documentación impresa..."
            />
          </div>

          <div className="md:col-span-3">
            <FieldLabel
              htmlFor="logo-avoid-rules"
              label="Usos prohibidos (qué evitar)"
              required
              hint="Restricciones clave para preservar la integridad del signo."
            />
            <div className="relative">
              <StudioTextarea
                id="logo-avoid-rules"
                rows={2}
                value={logo.avoidRules}
                onChange={(event) =>
                  onUpdateLogo({ avoidRules: event.target.value })
                }
                placeholder="Ej. No estirar proporciones, no añadir sombras paralelas ni rotar el isotipo..."
              />
            </div>
            <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-amber-300/80">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Estas reglas se incluirán automáticamente en la Design Bible y la
              guía para IA.
            </p>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
