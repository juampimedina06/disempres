import {
  ChevronDown,
  ChevronUp,
  Globe,
  Hand,
  Layers,
  MapPin,
  MessageSquare,
  Monitor,
  Navigation,
  RefreshCw,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Vibrate,
} from "lucide-react";
import { useState } from "react";
import { AiAssistBar } from "../components/ui/AiAssistBar.tsx";
import { DesignConceptHelp } from "../components/ui/DesignConceptHelp.tsx";
import {
  FieldLabel,
  ScopeBadge,
  SectionCard,
  StudioInput,
  StudioTextarea,
} from "../components/ui/StudioPrimitives.tsx";
import {
  parseMobileSpecAiResponse,
  parseUxPatternsAiResponse,
  parseWebSpecAiResponse,
} from "../utils/aiPromptHelper.ts";
import type {
  DesignProject,
  MobilePlatformSpec,
  UxPatterns,
  WebPlatformSpec,
} from "../types/design.ts";

export interface UxPatternsModuleProps {
  project: DesignProject;
  onUpdate: (updater: (project: DesignProject) => DesignProject) => void;
}

interface UxFieldConfig {
  key: keyof UxPatterns;
  label: string;
  hint: string;
  placeholder: string;
  icon: typeof Navigation;
}

const UX_PATTERN_FIELDS: readonly UxFieldConfig[] = [
  {
    key: "navigationPattern",
    label: "Patrón de navegación",
    hint: "Estructura principal de acceso entre secciones, jerarquía de regreso y persistencia de barra.",
    placeholder:
      "Ej. Barra inferior de 4 destinos en móvil y barra lateral colapsable en escritorio con rutas anidadas.",
    icon: Navigation,
  },
  {
    key: "overlayRules",
    label: "Capas, modales y teclado",
    hint: "Cuándo usar bottom sheet, modal centrado o pantalla completa, y cómo reaccionan al teclado virtual.",
    placeholder:
      "Ej. Bottom sheet para acciones rápidas, modal para confirmaciones destructivas y pantalla completa para formularios extensos.",
    icon: Layers,
  },
  {
    key: "loadingPattern",
    label: "Patrón de carga y espera",
    hint: "Uso de skeletons frente a spinners, carga progresiva y bloqueo parcial de botones en envío.",
    placeholder:
      "Ej. Skeletons estructurales para listas y tarjetas; spinner compacto dentro del botón al confirmar acciones.",
    icon: RefreshCw,
  },
  {
    key: "emptyStateRules",
    label: "Estados vacíos",
    hint: "Estructura visual, mensaje orientativo y acción primaria cuando aún no existen datos.",
    placeholder:
      "Ej. Icono lineal sutil, título conciso explicando qué aparecerá aquí y botón directo para crear el primer elemento.",
    icon: Sparkles,
  },
  {
    key: "errorRecoveryRules",
    label: "Recuperación de errores",
    hint: "Validación inline, conservación de datos ingresados, reintentos y manejo de pérdida de conexión.",
    placeholder:
      "Ej. Nunca borrar campos del formulario; mostrar causa en lenguaje claro junto a un botón de reintentar.",
    icon: ShieldAlert,
  },
  {
    key: "feedbackAndHaptics",
    label: "Retroalimentación y háptica",
    hint: "Toasts, confirmaciones visuales, transiciones de estado y respuesta háptica en dispositivos móviles.",
    placeholder:
      "Ej. Toast discreto inferior de 3.5 s para confirmaciones; háptica suave en selección y media en confirmaciones críticas.",
    icon: Vibrate,
  },
  {
    key: "chatAndCommsRules",
    label: "Mensajería y notificaciones",
    hint: "Reglas para chat en vivo, respuestas rápidas, banners contextuales y notificaciones push.",
    placeholder:
      "Ej. Respuestas rápidas predefinidas en contexto operativo, marcas de lectura discretas y alertas push agrupadas.",
    icon: MessageSquare,
  },
  {
    key: "mapsAndLiveStateRules",
    label: "Mapas y estados en tiempo real",
    hint: "Comportamiento de marcadores, rutas, sincronización en vivo y degradación ante señal inestable.",
    placeholder:
      "Ej. Mapa persistente de bajo ruido visual con ruta resaltada, ETA en cifras tabulares e indicador de reconexión.",
    icon: MapPin,
  },
];

const TOUCH_TARGET_PRESETS = [
  { px: 44, label: "44 px · iOS HIG" },
  { px: 48, label: "48 px · Material 3" },
] as const;

function getTouchTargetAssessment(px: number): {
  label: string;
  badgeClass: string;
  boxClass: string;
} {
  if (px < 44) {
    return {
      label: "Debajo del mínimo recomendado (44 px)",
      badgeClass: "border-amber-400/30 bg-amber-400/10 text-amber-300",
      boxClass: "border-amber-400/60 bg-amber-400/15 text-amber-200",
    };
  }
  if (px < 48) {
    return {
      label: "Cumple iOS HIG (44 px)",
      badgeClass: "border-sky-400/30 bg-sky-400/10 text-sky-300",
      boxClass: "border-sky-400/60 bg-sky-400/15 text-sky-200",
    };
  }
  return {
    label: "Cumple iOS HIG (44 px) y Material 3 (48 px)",
    badgeClass: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
    boxClass: "border-emerald-400/60 bg-emerald-400/15 text-emerald-200",
  };
}

export function UxPatternsModule({ project, onUpdate }: UxPatternsModuleProps) {
  const hasWebScope = project.scopes.includes("web");
  const hasAppScope = project.scopes.includes("app");

  const [expandInactiveWeb, setExpandInactiveWeb] = useState(false);
  const [expandInactiveMobile, setExpandInactiveMobile] = useState(false);

  const isWebExpanded = hasWebScope || expandInactiveWeb;
  const isMobileExpanded = hasAppScope || expandInactiveMobile;

  const filledUxCount = UX_PATTERN_FIELDS.filter(
    (field) => project.uxPatterns[field.key].trim().length > 0,
  ).length;

  const updateUxPattern = (key: keyof UxPatterns, value: string) => {
    onUpdate((prev) => ({
      ...prev,
      uxPatterns: {
        ...prev.uxPatterns,
        [key]: value,
      },
    }));
  };

  const updateWebSpec = (patch: Partial<WebPlatformSpec>) => {
    onUpdate((prev) => ({
      ...prev,
      platformSpecs: {
        ...prev.platformSpecs,
        web: {
          ...prev.platformSpecs.web,
          ...patch,
        },
      },
    }));
  };

  const updateMobileSpec = (patch: Partial<MobilePlatformSpec>) => {
    onUpdate((prev) => ({
      ...prev,
      platformSpecs: {
        ...prev.platformSpecs,
        mobile: {
          ...prev.platformSpecs.mobile,
          ...patch,
        },
      },
    }));
  };

  const currentTouchTarget = project.platformSpecs.mobile.minTouchTargetPx;
  const clampedPreviewSize = Math.max(
    24,
    Math.min(64, currentTouchTarget || 44),
  );
  const touchAssessment = getTouchTargetAssessment(currentTouchTarget);

  return (
    <div className="space-y-2">
      {/* Section 1: Shared UX Patterns */}
      <SectionCard
        title="Patrones UX Compartidos"
        description="Reglas transversales de interacción, estados del sistema y retroalimentación que garantizan coherencia en todo el producto."
        badge={
          <span className="inline-flex items-center rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] tabular-nums text-zinc-300">
            {filledUxCount}/{UX_PATTERN_FIELDS.length} definidos
          </span>
        }
      >
        <AiAssistBar
          project={project}
          section="uxPatterns"
          sectionLabel="Patrones UX Compartidos"
          parseResponse={parseUxPatternsAiResponse}
          onApply={(patch) =>
            onUpdate((prev) => ({
              ...prev,
              uxPatterns: {
                ...prev.uxPatterns,
                ...patch,
              },
            }))
          }
        />
        <div className="mb-4">
          <DesignConceptHelp
            concept="ux-overlays"
            label="¿Modal, Bottom Sheet o Skeleton? Ver ejemplo"
          />
        </div>
        <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2">
          {UX_PATTERN_FIELDS.map((field) => {
            const Icon = field.icon;
            const inputId = `ux-pattern-${field.key}`;
            return (
              <div
                key={field.key}
                className="border-t border-white/[0.08] pt-4"
              >
                <div className="mb-2.5 flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] border border-white/[0.10] bg-white/[0.04] text-zinc-300">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                  <FieldLabel
                    htmlFor={inputId}
                    label={field.label}
                    hint={field.hint}
                    className="mb-0"
                  />
                </div>
                <StudioTextarea
                  id={inputId}
                  rows={3}
                  value={project.uxPatterns[field.key]}
                  onChange={(event) =>
                    updateUxPattern(field.key, event.target.value)
                  }
                  placeholder={field.placeholder}
                />
              </div>
            );
          })}
        </div>
      </SectionCard>

      {/* Section 2: Platform Specs Overview */}
      <div className="pt-4">
        <div className="liquid-glass-subtle flex flex-col gap-2.5 rounded-[6px] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-zinc-100">
              Especificaciones por Plataforma
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Destacamos automáticamente las especificaciones según el alcance
              activo del proyecto. Puedes expandir cualquier plataforma para
              editarla en detalle.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {project.scopes.map((scope) => (
              <ScopeBadge key={scope} scope={scope} size="md" />
            ))}
          </div>
        </div>

        {/* Web Platform Specifications */}
        <SectionCard
          title="Especificaciones Web"
          description="Retícula, puntos de ruptura responsivos, interacción con puntero/teclado y compatibilidad de navegadores."
          className={hasWebScope ? "" : "opacity-80"}
          badge={
            <div className="flex flex-wrap items-center gap-2">
              <ScopeBadge scope="web" size="sm" />
              {hasWebScope ? (
                <span className="inline-flex items-center gap-1 rounded-[3px] border border-sky-400/30 bg-sky-400/10 px-2 py-0.5 text-[11px] font-medium text-sky-300">
                  <Monitor className="h-3 w-3" aria-hidden="true" />
                  Prioritario por alcance
                </span>
              ) : (
                <span className="inline-flex items-center rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-zinc-400">
                  Alcance inactivo
                </span>
              )}
            </div>
          }
          action={
            !hasWebScope ? (
              <button
                type="button"
                onClick={() => setExpandInactiveWeb((prev) => !prev)}
                className="liquid-glass-btn inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-medium"
                aria-expanded={isWebExpanded}
              >
                {isWebExpanded ? (
                  <>
                    Ocultar
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    Expandir para editar
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </>
                )}
              </button>
            ) : undefined
          }
        >
          {isWebExpanded ? (
            <>
              <AiAssistBar
                project={project}
                section="platformWeb"
                sectionLabel="Especificaciones Web"
                parseResponse={parseWebSpecAiResponse}
                onApply={(patch) => updateWebSpec(patch)}
              />
              <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2">
              <div>
                <FieldLabel
                  htmlFor="web-breakpoints"
                  label="Breakpoints responsivos"
                  hint="Anchos de corte y comportamiento entre móvil, tableta y escritorio."
                />
                <StudioTextarea
                  id="web-breakpoints"
                  rows={3}
                  value={project.platformSpecs.web.breakpoints}
                  onChange={(event) =>
                    updateWebSpec({ breakpoints: event.target.value })
                  }
                  placeholder="Ej. sm 640px, md 768px, lg 1024px, xl 1280px, 2xl 1440px."
                />
              </div>

              <div>
                <FieldLabel
                  htmlFor="web-grid-system"
                  label="Sistema de retícula y contenedores"
                  hint="Columnas, canales (gutters), ancho máximo y densidad de paneles."
                />
                <StudioTextarea
                  id="web-grid-system"
                  rows={3}
                  value={project.platformSpecs.web.gridSystem}
                  onChange={(event) =>
                    updateWebSpec({ gridSystem: event.target.value })
                  }
                  placeholder="Ej. 12 columnas en escritorio con gutter de 24px y contenedor máximo de 1280px."
                />
              </div>

              <div>
                <FieldLabel
                  htmlFor="web-hover-cursor"
                  label="Reglas de hover, foco y cursor"
                  hint="Estados de puntero, anillo de foco visible por teclado y atajos globales."
                />
                <StudioTextarea
                  id="web-hover-cursor"
                  rows={3}
                  value={project.platformSpecs.web.hoverCursorRules}
                  onChange={(event) =>
                    updateWebSpec({ hoverCursorRules: event.target.value })
                  }
                  placeholder="Ej. Transición de 150ms en hover, focus-visible de 2px con contraste alto y cursor pointer en acciones."
                />
              </div>

              <div>
                <FieldLabel
                  htmlFor="web-browser-support"
                  label="Soporte de navegadores"
                  hint="Versiones objetivo, degradación progresiva y criterios de rendimiento."
                />
                <StudioTextarea
                  id="web-browser-support"
                  rows={3}
                  value={project.platformSpecs.web.browserSupport}
                  onChange={(event) =>
                    updateWebSpec({ browserSupport: event.target.value })
                  }
                  placeholder="Ej. Últimas 2 versiones de Chrome, Safari, Firefox y Edge; soporte completo de prefers-reduced-motion."
                />
              </div>
            </div>
            </>
          ) : (
            <div className="flex items-center gap-2.5 rounded-[4px] border border-dashed border-white/[0.12] bg-white/[0.02] px-4 py-3 text-xs text-zinc-400">
              <Globe
                className="h-4 w-4 shrink-0 text-zinc-500"
                aria-hidden="true"
              />
              <span>
                El alcance <strong className="text-zinc-200">Web</strong> no
                está activo en Brief y Alcance. Expande esta sección si deseas
                documentar igualmente reglas de escritorio.
              </span>
            </div>
          )}
        </SectionCard>

        {/* Mobile Platform Specifications */}
        <SectionCard
          title="Especificaciones Móviles"
          description="Guías nativas iOS y Android, área táctil mínima verificada, áreas seguras, ergonomía del pulgar y gestos."
          className={hasAppScope ? "" : "opacity-80"}
          badge={
            <div className="flex flex-wrap items-center gap-2">
              <ScopeBadge scope="app" size="sm" />
              {hasAppScope ? (
                <span className="inline-flex items-center gap-1 rounded-[3px] border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                  <Smartphone className="h-3 w-3" aria-hidden="true" />
                  Prioritario por alcance
                </span>
              ) : (
                <span className="inline-flex items-center rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-zinc-400">
                  Alcance inactivo
                </span>
              )}
            </div>
          }
          action={
            !hasAppScope ? (
              <button
                type="button"
                onClick={() => setExpandInactiveMobile((prev) => !prev)}
                className="liquid-glass-btn inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-medium"
                aria-expanded={isMobileExpanded}
              >
                {isMobileExpanded ? (
                  <>
                    Ocultar
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    Expandir para editar
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </>
                )}
              </button>
            ) : undefined
          }
        >
          {isMobileExpanded ? (
            <div className="space-y-6">
              <AiAssistBar
                project={project}
                section="platformMobile"
                sectionLabel="Especificaciones Móviles"
                parseResponse={parseMobileSpecAiResponse}
                onApply={(patch) => updateMobileSpec(patch)}
              />
              <DesignConceptHelp
                concept="mobile-thumb-zone"
                label="¿Zona del pulgar y Safe Areas? Ver ejemplo visual"
              />
              {/* Touch Target Ruler + Numeric Input */}
              <div className="border-b border-white/[0.08] pb-6">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <FieldLabel
                      htmlFor="mobile-min-touch-target"
                      label="Área táctil mínima (px)"
                      hint="Estándar mínimo para botones, iconos interactivos y controles en pantalla táctil."
                    />
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <div className="w-28">
                        <StudioInput
                          id="mobile-min-touch-target"
                          type="number"
                          min={24}
                          max={72}
                          step={2}
                          value={currentTouchTarget}
                          onChange={(event) => {
                            const parsed = Number.parseInt(
                              event.target.value,
                              10,
                            );
                            if (!Number.isNaN(parsed)) {
                              updateMobileSpec({
                                minTouchTargetPx: Math.max(
                                  24,
                                  Math.min(72, parsed),
                                ),
                              });
                            }
                          }}
                          className="font-mono tabular-nums"
                        />
                      </div>

                      {TOUCH_TARGET_PRESETS.map((preset) => {
                        const isSelected = currentTouchTarget === preset.px;
                        return (
                          <button
                            key={preset.px}
                            type="button"
                            onClick={() =>
                              updateMobileSpec({ minTouchTargetPx: preset.px })
                            }
                            aria-pressed={isSelected}
                            className={`rounded-[4px] border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                              isSelected
                                ? "border-white/35 bg-white/[0.10] text-white"
                                : "border-white/[0.10] bg-white/[0.03] text-zinc-400 hover:border-white/[0.20] hover:text-zinc-200"
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Visual 44px / 48px Touch-Target Ruler Preview Frame */}
                  <div className="liquid-glass flex items-center gap-4 rounded-[6px] px-4 py-3.5">
                    <div className="flex flex-col items-center gap-1">
                      <div
                        className={`relative flex items-center justify-center rounded-[4px] border-2 border-dashed transition-all ${touchAssessment.boxClass}`}
                        style={{
                          width: `${clampedPreviewSize}px`,
                          height: `${clampedPreviewSize}px`,
                        }}
                        aria-label={`Vista previa proporcional de objetivo táctil de ${currentTouchTarget} píxeles`}
                      >
                        <Hand
                          className="h-4 w-4 opacity-80"
                          aria-hidden="true"
                        />
                      </div>
                      <span className="font-mono text-[10px] tabular-nums text-zinc-400">
                        {currentTouchTarget}×{currentTouchTarget} px
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <span
                        className={`inline-flex items-center rounded-[3px] border px-2 py-0.5 text-[11px] font-medium ${touchAssessment.badgeClass}`}
                      >
                        {touchAssessment.label}
                      </span>
                      <p className="text-[11px] text-zinc-400">
                        Referencia:{" "}
                        <span className="font-mono text-zinc-200">44 px</span>{" "}
                        iOS ·{" "}
                        <span className="font-mono text-zinc-200">48 px</span>{" "}
                        Android
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2">
                <div>
                  <FieldLabel
                    htmlFor="mobile-os-guidelines"
                    label="Guías de sistema operativo"
                    hint="Alineación con Apple Human Interface Guidelines y Material Design 3."
                  />
                  <StudioTextarea
                    id="mobile-os-guidelines"
                    rows={3}
                    value={project.platformSpecs.mobile.osGuidelines}
                    onChange={(event) =>
                      updateMobileSpec({ osGuidelines: event.target.value })
                    }
                    placeholder="Ej. Respetar navegación nativa por gesto en iOS y barra de sistema/back en Android."
                  />
                </div>

                <div>
                  <FieldLabel
                    htmlFor="mobile-safe-areas"
                    label="Reglas de áreas seguras"
                    hint="Márgenes para notch, Dynamic Island, barra de estado e indicador inferior."
                  />
                  <StudioTextarea
                    id="mobile-safe-areas"
                    rows={3}
                    value={project.platformSpecs.mobile.safeAreaRules}
                    onChange={(event) =>
                      updateMobileSpec({ safeAreaRules: event.target.value })
                    }
                    placeholder="Ej. Respetar env(safe-area-inset-top/bottom); ningún botón principal debe tocar el indicador inferior."
                  />
                </div>

                <div>
                  <FieldLabel
                    htmlFor="mobile-thumb-zone"
                    label="Ergonomía y zona del pulgar"
                    hint="Ubicación de acciones primarias, operación con una mano y controles frecuentes."
                  />
                  <StudioTextarea
                    id="mobile-thumb-zone"
                    rows={3}
                    value={project.platformSpecs.mobile.thumbZoneNotes}
                    onChange={(event) =>
                      updateMobileSpec({ thumbZoneNotes: event.target.value })
                    }
                    placeholder="Ej. CTA principal en el tercio inferior; acciones destructivas o secundarias en la cabecera."
                  />
                </div>

                <div>
                  <FieldLabel
                    htmlFor="mobile-native-gestures"
                    label="Gestos nativos"
                    hint="Deslizar para volver, arrastre de bottom sheets, pull-to-refresh y swipe en tarjetas."
                  />
                  <StudioTextarea
                    id="mobile-native-gestures"
                    rows={3}
                    value={project.platformSpecs.mobile.nativeGestures}
                    onChange={(event) =>
                      updateMobileSpec({ nativeGestures: event.target.value })
                    }
                    placeholder="Ej. Deslizar hacia abajo cierra hojas inferiores; pull-to-refresh en listados de actividad."
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 rounded-[4px] border border-dashed border-white/[0.12] bg-white/[0.02] px-4 py-3 text-xs text-zinc-400">
              <Smartphone
                className="h-4 w-4 shrink-0 text-zinc-500"
                aria-hidden="true"
              />
              <span>
                El alcance <strong className="text-zinc-200">App</strong> no
                está activo en Brief y Alcance. Expande esta sección si deseas
                documentar igualmente especificaciones móviles.
              </span>
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
