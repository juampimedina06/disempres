import {
  Bell,
  CheckCircle2,
  Compass,
  Globe,
  Home,
  Moon,
  Plus,
  Search,
  Smartphone,
  Sparkles,
  Sun,
  User,
} from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { buildGoogleFontStylesheetUrl } from "../modules/brand/brandUtils.ts";
import type { DesignProject, ElevationStyle } from "../types/design.ts";
import { ScopeBadge } from "./ui/StudioPrimitives.tsx";

export interface LiveBrandPreviewProps {
  project: DesignProject;
}

const PREVIEW_FONT_LINK_ID = "studio-bible-preview-fonts";

function getSurfaceElevationStyle(
  elevation: ElevationStyle,
  borderColor: string,
  isDark: boolean,
): CSSProperties {
  switch (elevation) {
    case "flat":
      return { border: "none", boxShadow: "none" };
    case "subtle-border":
      return { border: `1px solid ${borderColor}`, boxShadow: "none" };
    case "soft-shadow":
      return {
        border: `1px solid ${borderColor}`,
        boxShadow: isDark
          ? "0 8px 24px rgba(0, 0, 0, 0.38)"
          : "0 8px 24px rgba(15, 23, 42, 0.08)",
      };
    case "elevated":
      return {
        border: `1px solid ${borderColor}`,
        boxShadow: isDark
          ? "0 14px 36px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255,255,255,0.08)"
          : "0 14px 36px rgba(15, 23, 42, 0.14)",
      };
  }
}

export function LiveBrandPreview({ project }: LiveBrandPreviewProps) {
  const { brand, scopes } = project;
  const hasWeb = scopes.includes("web");
  const hasApp = scopes.includes("app");

  const [previewTheme, setPreviewTheme] = useState<"light" | "dark">(
    brand.colors.defaultTheme === "light" ? "light" : "dark",
  );

  // Ensure the project's fonts are loaded while viewing the Design Bible
  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }
    const url = buildGoogleFontStylesheetUrl([
      brand.typography.headingFont,
      brand.typography.bodyFont,
      brand.typography.monoFont,
    ]);
    const existing = document.getElementById(
      PREVIEW_FONT_LINK_ID,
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
      link.id = PREVIEW_FONT_LINK_ID;
      link.rel = "stylesheet";
      link.href = url;
      document.head.appendChild(link);
    }
  }, [
    brand.typography.headingFont,
    brand.typography.bodyFont,
    brand.typography.monoFont,
  ]);

  const palette =
    previewTheme === "light" ? brand.colors.light : brand.colors.dark;
  const isDark = previewTheme === "dark";

  const headingFont = `"${brand.typography.headingFont || "Plus Jakarta Sans"}", system-ui, sans-serif`;
  const bodyFont = `"${brand.typography.bodyFont || "Inter"}", system-ui, sans-serif`;
  const monoFont = `"${brand.typography.monoFont || "JetBrains Mono"}", ui-monospace, monospace`;

  const rSm = `${brand.surfaces.borderRadiusSm}px`;
  const rMd = `${brand.surfaces.borderRadiusMd}px`;
  const rLg = `${brand.surfaces.borderRadiusLg}px`;
  const rSheet = `${brand.surfaces.borderRadiusSheet}px`;

  const cardElevation = getSurfaceElevationStyle(
    brand.surfaces.elevationStyle,
    palette.border,
    isDark,
  );

  const glassStyle: CSSProperties = brand.surfaces.useGlassBlur
    ? {
        backdropFilter: `blur(${brand.surfaces.blurIntensityPx}px)`,
        WebkitBackdropFilter: `blur(${brand.surfaces.blurIntensityPx}px)`,
      }
    : {};

  const primaryCta = brand.microcopy.primaryCta.trim() || "Comenzar ahora";
  const secondaryCta = brand.microcopy.secondaryCta.trim() || "Ver detalles";
  const successToast =
    brand.microcopy.successToast.trim() || "Cambios guardados correctamente";
  const strokeWidth = brand.iconography.strokeWidthPx || 1.75;
  const numericClass = brand.typography.useTabularNums ? "tabular-nums" : "";

  return (
    <section className="print-avoid-break mb-6 rounded-[10px] border border-[#E5E5E5] bg-white p-5 shadow-[0_1px_4px_rgba(0,0,0,0.05)] sm:p-6">
      {/* Header */}
      <div className="mb-5 flex flex-col gap-3 border-b border-[#EFEFEF] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-[4px] border border-[#BFE3FF] bg-[#E5F4FF] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#007BE5]">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Vista Previa Aplicada
            </span>
            {hasWeb ? <ScopeBadge scope="web" size="sm" /> : null}
            {hasApp ? <ScopeBadge scope="app" size="sm" /> : null}
          </div>
          <h2 className="mt-1.5 text-base font-semibold tracking-tight text-[#1E1E1E]">
            Así se ve tu sistema en un producto real
          </h2>
          <p className="mt-0.5 text-xs text-[#666666]">
            Ejemplo genérico renderizado en vivo con tu paleta, tipografía,
            radios, elevación y microcopy.
          </p>
        </div>

        {/* Theme Switcher */}
        <div className="inline-flex shrink-0 items-center rounded-[6px] border border-[#E0E0E0] bg-[#F5F5F5] p-0.5 print:hidden">
          <button
            type="button"
            onClick={() => setPreviewTheme("light")}
            className={`inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-xs font-medium transition-colors ${
              previewTheme === "light"
                ? "bg-white text-[#1E1E1E] shadow-xs"
                : "text-[#666666] hover:text-[#1E1E1E]"
            }`}
          >
            <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            Claro
          </button>
          <button
            type="button"
            onClick={() => setPreviewTheme("dark")}
            className={`preserve-colors inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-xs font-medium transition-colors ${
              previewTheme === "dark"
                ? "bg-[#1E1E1E] text-white shadow-xs"
                : "text-[#666666] hover:text-[#1E1E1E]"
            }`}
          >
            <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            Oscuro
          </button>
        </div>
      </div>

      {/* Neither Web nor App active -> Brand-only Specimen */}
      {!hasWeb && !hasApp ? (
        <div
          className="live-brand-preview p-6"
          style={{
            backgroundColor: palette.background,
            color: palette.textPrimary,
            borderRadius: rLg,
            border: `1px solid ${palette.border}`,
            fontFamily: bodyFont,
          }}
        >
          <p className="text-xs" style={{ color: palette.textSecondary }}>
            Elegiste únicamente el alcance <strong>Marca</strong>. Si activás{" "}
            <strong>Web</strong> o <strong>App</strong> en Brief y Alcance, acá
            se generarán automáticamente los ejemplos visuales de escritorio y
            móvil.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <div
              className="px-4 py-2 text-sm font-semibold"
              style={{
                backgroundColor: palette.primary,
                color: palette.primaryForeground,
                borderRadius: rSm,
              }}
            >
              {primaryCta}
            </div>
            <div
              className="px-4 py-2 text-sm font-medium"
              style={{
                backgroundColor: palette.surface,
                color: palette.textPrimary,
                border: `1px solid ${palette.border}`,
                borderRadius: rSm,
              }}
            >
              {secondaryCta}
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`live-brand-preview grid grid-cols-1 gap-6 ${
            hasWeb && hasApp ? "xl:grid-cols-12" : ""
          }`}
        >
          {/* WEB DESKTOP MOCKUP */}
          {hasWeb ? (
            <div className={hasApp ? "xl:col-span-8" : "w-full"}>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                <Globe className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                Ejemplo Web (Escritorio)
              </div>

              <div
                className="overflow-hidden border border-white/[0.14]"
                style={{
                  borderRadius: rLg,
                  backgroundColor: palette.background,
                  color: palette.textPrimary,
                  fontFamily: bodyFont,
                  lineHeight: brand.typography.bodyLineHeight,
                }}
              >
                {/* Browser Top Bar */}
                <div
                  className="flex items-center justify-between px-4 py-2.5"
                  style={{
                    backgroundColor: palette.surface,
                    borderBottom: `1px solid ${palette.border}`,
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                  </div>
                  <div
                    className="px-3 py-0.5 text-[10px]"
                    style={{
                      backgroundColor: palette.background,
                      color: palette.textSecondary,
                      border: `1px solid ${palette.border}`,
                      borderRadius: rSm,
                      fontFamily: monoFont,
                    }}
                  >
                    app.
                    {(project.name || "marca")
                      .toLowerCase()
                      .replace(/[^a-z0-9]/g, "")}
                    .com
                  </div>
                  <div className="w-10" />
                </div>

                {/* App Navbar */}
                <div
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
                  style={{
                    backgroundColor: palette.surface,
                    borderBottom: `1px solid ${palette.border}`,
                    ...glassStyle,
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    {brand.logo.isotypeDataUrl ? (
                      <img
                        src={brand.logo.isotypeDataUrl}
                        alt=""
                        className="h-6 w-6 object-contain"
                      />
                    ) : (
                      <span
                        className="flex h-6 w-6 items-center justify-center text-[11px] font-bold"
                        style={{
                          backgroundColor: palette.primary,
                          color: palette.primaryForeground,
                          borderRadius: rSm,
                        }}
                      >
                        {(project.name || "M").slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <span
                      className="text-sm tracking-tight"
                      style={{
                        fontFamily: headingFont,
                        fontWeight: brand.typography.headingWeight,
                      }}
                    >
                      {brand.logo.primaryLabel || project.name}
                    </span>
                  </div>

                  <div
                    className="hidden items-center gap-4 text-xs sm:flex"
                    style={{ color: palette.textSecondary }}
                  >
                    <span>Inicio</span>
                    <span>Panel</span>
                    <span>Actividad</span>
                  </div>

                  <button
                    type="button"
                    className="px-3 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: palette.primary,
                      color: palette.primaryForeground,
                      borderRadius: rSm,
                    }}
                  >
                    {primaryCta}
                  </button>
                </div>

                {/* Web Body */}
                <div className="space-y-4 p-5">
                  {/* Hero Card */}
                  <div
                    className="p-5"
                    style={{
                      backgroundColor: palette.surface,
                      borderRadius: rMd,
                      ...cardElevation,
                    }}
                  >
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold"
                      style={{
                        backgroundColor: `${palette.secondary}22`,
                        color: palette.secondary,
                        borderRadius: rSm,
                      }}
                    >
                      <Sparkles
                        className="h-3 w-3"
                        strokeWidth={strokeWidth}
                        aria-hidden="true"
                      />
                      {brand.personality.archetype || "Producto Digital"}
                    </span>
                    <h3
                      className="mt-2.5 text-xl tracking-tight"
                      style={{
                        fontFamily: headingFont,
                        fontWeight: brand.typography.headingWeight,
                      }}
                    >
                      {project.name}:{" "}
                      {project.tagline ||
                        "Experiencia clara y coherente en cada pantalla"}
                    </h3>
                    <p
                      className="mt-1.5 max-w-xl text-xs"
                      style={{ color: palette.textSecondary }}
                    >
                      {project.brief.valueProposition ||
                        "Así conviven tu tipografía de titulares, textos de cuerpo, botones y jerarquía de superficies en un entorno web real."}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-2.5">
                      <span
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
                        style={{
                          backgroundColor: palette.primary,
                          color: palette.primaryForeground,
                          borderRadius: rSm,
                        }}
                      >
                        <Plus
                          className="h-3.5 w-3.5"
                          strokeWidth={strokeWidth}
                          aria-hidden="true"
                        />
                        {primaryCta}
                      </span>
                      <span
                        className="inline-flex items-center px-3.5 py-2 text-xs font-medium"
                        style={{
                          backgroundColor: palette.surfaceElevated,
                          color: palette.textPrimary,
                          border: `1px solid ${palette.border}`,
                          borderRadius: rSm,
                        }}
                      >
                        {secondaryCta}
                      </span>
                    </div>
                  </div>

                  {/* KPI Cards */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                      {
                        label: "Conversión activa",
                        value: "94,8%",
                        badge: "+12.4%",
                        color: palette.success,
                      },
                      {
                        label: "Ingresos del mes",
                        value: "$24.850",
                        badge: "En objetivo",
                        color: palette.info,
                      },
                      {
                        label: "Tiempo promedio",
                        value: "01:42",
                        badge: "Óptimo",
                        color: palette.accent,
                      },
                    ].map((kpi) => (
                      <div
                        key={kpi.label}
                        className="p-3.5"
                        style={{
                          backgroundColor: palette.surfaceElevated,
                          borderRadius: rMd,
                          ...cardElevation,
                        }}
                      >
                        <div
                          className="text-[11px]"
                          style={{ color: palette.textSecondary }}
                        >
                          {kpi.label}
                        </div>
                        <div className="mt-1 flex items-baseline justify-between gap-2">
                          <span
                            className={`text-lg font-bold ${numericClass}`}
                            style={{ fontFamily: monoFont }}
                          >
                            {kpi.value}
                          </span>
                          <span
                            className="px-1.5 py-0.5 text-[10px] font-medium"
                            style={{
                              backgroundColor: `${kpi.color}20`,
                              color: kpi.color,
                              borderRadius: rSm,
                            }}
                          >
                            {kpi.badge}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Toast Feedback */}
                  <div
                    className="flex items-center justify-between gap-2 px-3.5 py-2 text-xs"
                    style={{
                      backgroundColor: `${palette.success}18`,
                      border: `1px solid ${palette.success}45`,
                      color: palette.textPrimary,
                      borderRadius: rSm,
                    }}
                  >
                    <span className="flex items-center gap-2">
                      <CheckCircle2
                        className="h-4 w-4 shrink-0"
                        style={{ color: palette.success }}
                        strokeWidth={strokeWidth}
                        aria-hidden="true"
                      />
                      {successToast}
                    </span>
                    <span
                      className="text-[10px] font-medium"
                      style={{ color: palette.success }}
                    >
                      OK
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {/* MOBILE APP MOCKUP */}
          {hasApp ? (
            <div
              className={`flex flex-col items-center ${
                hasWeb ? "xl:col-span-4" : "w-full"
              }`}
            >
              <div className="mb-2 flex items-center gap-1.5 self-start text-xs font-medium text-zinc-300 xl:self-center">
                <Smartphone
                  className="h-3.5 w-3.5 text-emerald-300"
                  aria-hidden="true"
                />
                Ejemplo Mobile (App)
              </div>

              <div
                className="flex w-full max-w-[300px] flex-col overflow-hidden border-[3px] border-white/[0.18] shadow-[0_18px_40px_rgba(0,0,0,0.5)]"
                style={{
                  borderRadius: "28px",
                  backgroundColor: palette.background,
                  color: palette.textPrimary,
                  fontFamily: bodyFont,
                }}
              >
                {/* Status Bar & Safe Area */}
                <div className="flex items-center justify-between px-5 pb-1.5 pt-3 text-[10px] font-semibold">
                  <span className={numericClass} style={{ fontFamily: monoFont }}>
                    09:41
                  </span>
                  <div className="h-3.5 w-16 rounded-full bg-black/40" />
                  <span style={{ color: palette.textSecondary }}>5G · 98%</span>
                </div>

                {/* App Header */}
                <div className="flex items-center justify-between px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    {brand.logo.isotypeDataUrl ? (
                      <img
                        src={brand.logo.isotypeDataUrl}
                        alt=""
                        className="h-6 w-6 object-contain"
                      />
                    ) : (
                      <span
                        className="flex h-6 w-6 items-center justify-center text-[10px] font-bold"
                        style={{
                          backgroundColor: palette.primary,
                          color: palette.primaryForeground,
                          borderRadius: rSm,
                        }}
                      >
                        {(project.name || "M").slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <span
                      className="text-sm"
                      style={{
                        fontFamily: headingFont,
                        fontWeight: brand.typography.headingWeight,
                      }}
                    >
                      {project.name}
                    </span>
                  </div>
                  <span
                    className="flex h-8 w-8 items-center justify-center"
                    style={{
                      backgroundColor: palette.surface,
                      border: `1px solid ${palette.border}`,
                      borderRadius: rSm,
                    }}
                  >
                    <Bell
                      className="h-4 w-4"
                      strokeWidth={strokeWidth}
                      aria-hidden="true"
                    />
                  </span>
                </div>

                {/* Mobile Content */}
                <div className="flex-1 space-y-3 px-4 pb-3">
                  {/* Balance / Highlight Card */}
                  <div
                    className="p-4"
                    style={{
                      backgroundColor: palette.surface,
                      borderRadius: rMd,
                      ...cardElevation,
                    }}
                  >
                    <div
                      className="text-[10px] uppercase tracking-wider"
                      style={{ color: palette.textSecondary }}
                    >
                      Resumen activo
                    </div>
                    <div
                      className={`mt-1 text-xl font-bold ${numericClass}`}
                      style={{ fontFamily: headingFont }}
                    >
                      $14.850,00
                    </div>
                    <div
                      className="mt-1 text-[11px]"
                      style={{ color: palette.secondary }}
                    >
                      ● Todo al día · Sin alertas
                    </div>
                  </div>

                  {/* Quick List */}
                  <div className="space-y-2">
                    {[
                      { title: "Actividad reciente", meta: "Hace 4 min" },
                      { title: "Próximo paso sugerido", meta: "Listo" },
                    ].map((row) => (
                      <div
                        key={row.title}
                        className="flex items-center justify-between px-3 py-2.5 text-xs"
                        style={{
                          backgroundColor: palette.surfaceElevated,
                          borderRadius: rSm,
                          border: `1px solid ${palette.border}`,
                        }}
                      >
                        <span className="font-medium">{row.title}</span>
                        <span
                          className="text-[10px]"
                          style={{ color: palette.textSecondary }}
                        >
                          {row.meta}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Sheet / Thumb-Zone CTA */}
                <div
                  className="px-4 pb-2 pt-3"
                  style={{
                    backgroundColor: palette.surface,
                    borderTop: `1px solid ${palette.border}`,
                    borderTopLeftRadius: rSheet,
                    borderTopRightRadius: rSheet,
                    ...glassStyle,
                  }}
                >
                  <div
                    className="mx-auto mb-2.5 h-1 w-9 rounded-full"
                    style={{ backgroundColor: palette.border }}
                  />
                  <div
                    className="flex w-full items-center justify-center py-2.5 text-xs font-semibold"
                    style={{
                      backgroundColor: palette.primary,
                      color: palette.primaryForeground,
                      borderRadius: rMd,
                      minHeight: `${Math.min(52, Math.max(40, project.platformSpecs.mobile.minTouchTargetPx || 44))}px`,
                    }}
                  >
                    {primaryCta}
                  </div>

                  {/* Bottom Tab Bar */}
                  <div
                    className="mt-3 flex items-center justify-around pt-2 text-[10px]"
                    style={{
                      borderTop: `1px solid ${palette.border}`,
                      color: palette.textSecondary,
                    }}
                  >
                    <span
                      className="flex flex-col items-center gap-0.5 font-semibold"
                      style={{ color: palette.primary }}
                    >
                      <Home
                        className="h-4 w-4"
                        strokeWidth={strokeWidth}
                        aria-hidden="true"
                      />
                      Inicio
                    </span>
                    <span className="flex flex-col items-center gap-0.5">
                      <Compass
                        className="h-4 w-4"
                        strokeWidth={strokeWidth}
                        aria-hidden="true"
                      />
                      Explorar
                    </span>
                    <span className="flex flex-col items-center gap-0.5">
                      <Search
                        className="h-4 w-4"
                        strokeWidth={strokeWidth}
                        aria-hidden="true"
                      />
                      Buscar
                    </span>
                    <span className="flex flex-col items-center gap-0.5">
                      <User
                        className="h-4 w-4"
                        strokeWidth={strokeWidth}
                        aria-hidden="true"
                      />
                      Perfil
                    </span>
                  </div>
                  {/* Home indicator */}
                  <div
                    className="mx-auto mt-2.5 h-1 w-24 rounded-full"
                    style={{ backgroundColor: palette.border }}
                  />
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
