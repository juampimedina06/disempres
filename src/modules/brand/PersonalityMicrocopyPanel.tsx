import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Inbox,
  Loader2,
  MessageSquare,
  Plus,
  Sliders,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  FieldLabel,
  SectionCard,
  StudioInput,
  StudioTextarea,
} from "../../components/ui/StudioPrimitives.tsx";
import type {
  BrandIdentity,
  BrandPersonality,
  MicrocopyBank,
} from "../../types/design.ts";
import { describeAxisBalance } from "./brandUtils.ts";

export interface PersonalityMicrocopyPanelProps {
  projectName: string;
  brand: BrandIdentity;
  onUpdatePersonality: (patch: Partial<BrandPersonality>) => void;
  onUpdateMicrocopy: (patch: Partial<MicrocopyBank>) => void;
}

type PersonalityAxisKey =
  | "formalCasual"
  | "luxuryAccessible"
  | "editorialUtilitarian"
  | "calmEnergetic";

interface AxisConfig {
  key: PersonalityAxisKey;
  leftLabel: string;
  rightLabel: string;
  hint: string;
}

const PERSONALITY_AXES: readonly AxisConfig[] = [
  {
    key: "formalCasual",
    leftLabel: "Formal",
    rightLabel: "Cercano",
    hint: "Distancia conversacional entre trato institucional y calidez cotidiana.",
  },
  {
    key: "luxuryAccessible",
    leftLabel: "Lujo Sobrio",
    rightLabel: "Masivo Accesible",
    hint: "Exclusividad reservada frente a cercanía universal y directa.",
  },
  {
    key: "editorialUtilitarian",
    leftLabel: "Editorial",
    rightLabel: "Utilitario",
    hint: "Narrativa contemplativa y pausada frente a eficiencia funcional.",
  },
  {
    key: "calmEnergetic",
    leftLabel: "Sereno",
    rightLabel: "Energético",
    hint: "Ritmo tranquilo y silencioso frente a dinamismo e impulso visual.",
  },
];

interface MicrocopyFieldConfig {
  key: keyof MicrocopyBank;
  label: string;
  placeholder: string;
  hint: string;
  previewMode: PreviewMode;
}

type PreviewMode =
  | "default"
  | "loading"
  | "waiting"
  | "empty"
  | "cancel"
  | "error"
  | "success";

const MICROCOPY_FIELDS: readonly MicrocopyFieldConfig[] = [
  {
    key: "primaryCta",
    label: "CTA principal",
    placeholder: "Ej. Confirmar reserva",
    hint: "Acción primaria dominante en pantallas y flujos.",
    previewMode: "default",
  },
  {
    key: "secondaryCta",
    label: "CTA secundario",
    placeholder: "Ej. Volver atrás",
    hint: "Acción alternativa o de retroceso sin peso visual competitivo.",
    previewMode: "default",
  },
  {
    key: "loadingState",
    label: "Estado de carga",
    placeholder: "Ej. Cargando información...",
    hint: "Mensaje breve mientras se sincronizan datos iniciales.",
    previewMode: "loading",
  },
  {
    key: "waitingState",
    label: "Estado de espera",
    placeholder: "Ej. Procesando tu solicitud...",
    hint: "Acompaña procesos activos que requieren unos segundos.",
    previewMode: "waiting",
  },
  {
    key: "emptyState",
    label: "Pantalla vacía",
    placeholder: "Ej. Aún no hay elementos registrados.",
    hint: "Texto orientador cuando una lista o vista no tiene registros.",
    previewMode: "empty",
  },
  {
    key: "cancellationPrompt",
    label: "Prompt de cancelación",
    placeholder: "Ej. ¿Deseas cancelar esta operación?",
    hint: "Confirmación antes de descartar cambios o cancelar un flujo.",
    previewMode: "cancel",
  },
  {
    key: "errorGeneric",
    label: "Error genérico",
    placeholder: "Ej. No se pudo completar la acción. Inténtalo nuevamente.",
    hint: "Comunicación constructiva ante fallos inesperados.",
    previewMode: "error",
  },
  {
    key: "successToast",
    label: "Confirmación / Toast",
    placeholder: "Ej. Cambios guardados correctamente.",
    hint: "Aviso discreto no bloqueante al completar una acción.",
    previewMode: "success",
  },
];

const PREVIEW_TABS: readonly { id: PreviewMode; label: string }[] = [
  { id: "default", label: "Botones" },
  { id: "loading", label: "Carga" },
  { id: "waiting", label: "Espera" },
  { id: "empty", label: "Vacío" },
  { id: "cancel", label: "Cancelar" },
  { id: "error", label: "Error" },
  { id: "success", label: "Toast" },
];

export function PersonalityMicrocopyPanel({
  projectName,
  brand,
  onUpdatePersonality,
  onUpdateMicrocopy,
}: PersonalityMicrocopyPanelProps) {
  const { personality, microcopy, colors, surfaces } = brand;
  const [newDoItem, setNewDoItem] = useState("");
  const [newDontItem, setNewDontItem] = useState("");
  const [previewMode, setPreviewMode] = useState<PreviewMode>("default");
  const [isSimulatingFlow, setIsSimulatingFlow] = useState(false);

  const previewPalette =
    colors.defaultTheme === "light" ? colors.light : colors.dark;

  useEffect(() => {
    if (!isSimulatingFlow) {
      return;
    }
    setPreviewMode("loading");
    const waitingTimer = window.setTimeout(() => {
      setPreviewMode("waiting");
    }, 900);
    const successTimer = window.setTimeout(() => {
      setPreviewMode("success");
      setIsSimulatingFlow(false);
    }, 1900);

    return () => {
      window.clearTimeout(waitingTimer);
      window.clearTimeout(successTimer);
    };
  }, [isSimulatingFlow]);

  const handleAddRule = (listKey: "doList" | "dontList", draft: string) => {
    const trimmed = draft.trim();
    if (!trimmed) {
      return;
    }
    const current = personality[listKey];
    onUpdatePersonality({ [listKey]: [...current, trimmed] });
    if (listKey === "doList") {
      setNewDoItem("");
    } else {
      setNewDontItem("");
    }
  };

  const handleEditRule = (
    listKey: "doList" | "dontList",
    index: number,
    value: string,
  ) => {
    const updated = personality[listKey].map((item, idx) =>
      idx === index ? value : item,
    );
    onUpdatePersonality({ [listKey]: updated });
  };

  const handleRemoveRule = (listKey: "doList" | "dontList", index: number) => {
    const updated = personality[listKey].filter((_, idx) => idx !== index);
    onUpdatePersonality({ [listKey]: updated });
  };

  const handleRunInteractivePreview = () => {
    setIsSimulatingFlow(true);
  };

  return (
    <div className="space-y-6">
      {/* Section 1: Personality Sliders & Archetype */}
      <SectionCard
        title="Personalidad de Marca y Voz Editorial"
        description="Ajusta los cuatro ejes bipolares para calibrar el carácter visual y verbal del sistema."
        badge={
          <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300">
            <Sliders className="h-3 w-3" aria-hidden="true" />4 ejes activos
          </span>
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {PERSONALITY_AXES.map((axis) => {
            const value = personality[axis.key];
            const descriptor = describeAxisBalance(
              value,
              axis.leftLabel,
              axis.rightLabel,
            );
            const inputId = `axis-${axis.key}`;

            return (
              <div
                key={axis.key}
                className="rounded-xl border border-[#232a3a] bg-[#0b0d12] p-4"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label
                    htmlFor={inputId}
                    className="text-xs font-semibold text-slate-100"
                  >
                    {axis.leftLabel} ↔ {axis.rightLabel}
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-[#232a3a] bg-[#131720] px-2 py-0.5 text-[11px] text-slate-300">
                      {descriptor}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-indigo-300">
                      {value}
                    </span>
                  </div>
                </div>

                <input
                  id={inputId}
                  type="range"
                  min={0}
                  max={100}
                  value={value}
                  onChange={(event) =>
                    onUpdatePersonality({
                      [axis.key]: Number(event.target.value),
                    })
                  }
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#1c2230] accent-indigo-500"
                />

                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                  <span>{axis.leftLabel} (0)</span>
                  <span className="text-slate-600">|</span>
                  <span>{axis.rightLabel} (100)</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  {axis.hint}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <FieldLabel
              htmlFor="brand-archetype"
              label="Arquetipo de marca"
              required
              hint="Referente simbólico que resume la actitud del producto."
            />
            <StudioInput
              id="brand-archetype"
              type="text"
              value={personality.archetype}
              onChange={(event) =>
                onUpdatePersonality({ archetype: event.target.value })
              }
              placeholder="Ej. Arquitecto Preciso, Conserje Ejecutivo"
            />
          </div>

          <div className="md:col-span-2">
            <FieldLabel
              htmlFor="brand-voice-tone"
              label="Voz y tono editorial"
              required
              hint="Describe cómo habla la interfaz al usuario en situaciones cotidianas y críticas."
            />
            <StudioTextarea
              id="brand-voice-tone"
              rows={2}
              value={personality.voiceTone}
              onChange={(event) =>
                onUpdatePersonality({ voiceTone: event.target.value })
              }
              placeholder="Ej. Claro, sereno y resolutivo. Habla en español neutro sin tecnicismos innecesarios..."
            />
          </div>
        </div>

        {/* Do / Don't Rule Lists */}
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Qué SÍ decir */}
          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.03] p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 text-emerald-400"
                  aria-hidden="true"
                />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  Qué SÍ decir
                </h3>
              </div>
              <span className="font-mono text-[11px] tabular-nums text-emerald-300/80">
                {personality.doList.length} reglas
              </span>
            </div>

            <div className="space-y-2">
              {personality.doList.length === 0 ? (
                <p className="rounded-lg border border-dashed border-emerald-500/20 px-3 py-3 text-center text-xs text-slate-400">
                  Agrega pautas de redacción positiva para el equipo.
                </p>
              ) : (
                personality.doList.map((rule, index) => (
                  <div
                    key={`do-${index}`}
                    className="flex items-center gap-2 rounded-lg border border-[#232a3a] bg-[#0b0d12] px-2.5 py-1.5"
                  >
                    <Check
                      className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={rule}
                      aria-label={`Regla positiva ${index + 1}`}
                      onChange={(event) =>
                        handleEditRule("doList", index, event.target.value)
                      }
                      className="min-w-0 flex-1 bg-transparent text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveRule("doList", index)}
                      aria-label={`Eliminar regla positiva ${index + 1}`}
                      className="rounded-md p-1 text-slate-500 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="mt-3 flex gap-2">
              <StudioInput
                type="text"
                value={newDoItem}
                aria-label="Nueva pauta Qué SÍ decir"
                onChange={(event) => setNewDoItem(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleAddRule("doList", newDoItem);
                  }
                }}
                placeholder="Ej. Usar verbos concretos en botones..."
                className="py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => handleAddRule("doList", newDoItem)}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3 py-2 text-xs font-medium text-emerald-200 transition-colors hover:bg-emerald-500/25"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Agregar
              </button>
            </div>
          </div>

          {/* Qué NO decir */}
          <div className="rounded-xl border border-rose-500/25 bg-rose-500/[0.03] p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <X className="h-4 w-4 text-rose-400" aria-hidden="true" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-300">
                  Qué NO decir
                </h3>
              </div>
              <span className="font-mono text-[11px] tabular-nums text-rose-300/80">
                {personality.dontList.length} límites
              </span>
            </div>

            <div className="space-y-2">
              {personality.dontList.length === 0 ? (
                <p className="rounded-lg border border-dashed border-rose-500/20 px-3 py-3 text-center text-xs text-slate-400">
                  Agrega expresiones o enfoques prohibidos.
                </p>
              ) : (
                personality.dontList.map((rule, index) => (
                  <div
                    key={`dont-${index}`}
                    className="flex items-center gap-2 rounded-lg border border-[#232a3a] bg-[#0b0d12] px-2.5 py-1.5"
                  >
                    <X
                      className="h-3.5 w-3.5 shrink-0 text-rose-400"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={rule}
                      aria-label={`Restricción ${index + 1}`}
                      onChange={(event) =>
                        handleEditRule("dontList", index, event.target.value)
                      }
                      className="min-w-0 flex-1 bg-transparent text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveRule("dontList", index)}
                      aria-label={`Eliminar restricción ${index + 1}`}
                      className="rounded-md p-1 text-slate-500 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="mt-3 flex gap-2">
              <StudioInput
                type="text"
                value={newDontItem}
                aria-label="Nueva restricción Qué NO decir"
                onChange={(event) => setNewDontItem(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleAddRule("dontList", newDontItem);
                  }
                }}
                placeholder="Ej. Evitar códigos técnicos de error..."
                className="py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => handleAddRule("dontList", newDontItem)}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-rose-500/35 bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/25"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Agregar
              </button>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Section 2: Microcopy Bank + Live Miniature UI Preview */}
      <SectionCard
        title="Banco de Microcopy y Vista Previa en Vivo"
        description="Define los textos exactos de interfaz y comprueba cómo se sienten dentro de una pantalla real."
        badge={
          <span className="inline-flex items-center gap-1 rounded-full border border-[#232a3a] bg-[#1c2230] px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
            <MessageSquare className="h-3 w-3 text-indigo-400" aria-hidden="true" />
            8 contextos clave
          </span>
        }
      >
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Editor inputs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:col-span-7">
            {MICROCOPY_FIELDS.map((field) => {
              const id = `microcopy-${field.key}`;
              return (
                <div key={field.key}>
                  <FieldLabel
                    htmlFor={id}
                    label={field.label}
                    hint={field.hint}
                  />
                  <StudioInput
                    id={id}
                    type="text"
                    value={microcopy[field.key]}
                    onFocus={() => {
                      if (!isSimulatingFlow) {
                        setPreviewMode(field.previewMode);
                      }
                    }}
                    onChange={(event) =>
                      onUpdateMicrocopy({ [field.key]: event.target.value })
                    }
                    placeholder={field.placeholder}
                  />
                </div>
              );
            })}
          </div>

          {/* Live Miniature UI Preview Card */}
          <div className="xl:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-[#232a3a] bg-[#0b0d12] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                  <Sparkles
                    className="h-3.5 w-3.5 text-indigo-400"
                    aria-hidden="true"
                  />
                  Simulador de Microcopy
                </span>
                <span className="text-[11px] text-slate-400">
                  Haz clic en un estado o prueba los botones
                </span>
              </div>

              {/* State Selector Pills */}
              <div className="mb-3 flex flex-wrap gap-1.5">
                {PREVIEW_TABS.map((tab) => {
                  const active = previewMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setIsSimulatingFlow(false);
                        setPreviewMode(tab.id);
                      }}
                      className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
                        active
                          ? "border-indigo-500/60 bg-indigo-500/20 text-indigo-200"
                          : "border-[#232a3a] bg-[#131720] text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Miniature Interactive App Card rendered with user's palette */}
              <div
                className="overflow-hidden border transition-all"
                style={{
                  backgroundColor: previewPalette.background,
                  borderColor: previewPalette.border,
                  borderRadius: `${surfaces.borderRadiusLg}px`,
                  color: previewPalette.textPrimary,
                }}
              >
                {/* Mini header */}
                <div
                  className="flex items-center justify-between border-b px-4 py-2.5"
                  style={{
                    backgroundColor: previewPalette.surface,
                    borderColor: previewPalette.border,
                  }}
                >
                  <span className="truncate text-xs font-semibold">
                    {projectName || "Sistema de Producto"}
                  </span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                    style={{
                      backgroundColor: `${previewPalette.primary}20`,
                      color: previewPalette.primary,
                    }}
                  >
                    {personality.archetype || "Voz de marca"}
                  </span>
                </div>

                {/* Dynamic State Body */}
                <div className="space-y-3 p-4">
                  {previewMode === "default" ? (
                    <div
                      className="border p-3"
                      style={{
                        backgroundColor: previewPalette.surface,
                        borderColor: previewPalette.border,
                        borderRadius: `${surfaces.borderRadiusMd}px`,
                      }}
                    >
                      <p className="text-xs font-semibold">
                        Resumen de operación lista
                      </p>
                      <p
                        className="mt-1 text-[11px] leading-relaxed"
                        style={{ color: previewPalette.textSecondary }}
                      >
                        Pulsa el botón principal para simular la secuencia carga →
                        espera → confirmación.
                      </p>
                    </div>
                  ) : null}

                  {previewMode === "loading" ? (
                    <div
                      className="flex items-center gap-2.5 border p-3"
                      style={{
                        backgroundColor: previewPalette.surface,
                        borderColor: previewPalette.border,
                        borderRadius: `${surfaces.borderRadiusMd}px`,
                      }}
                    >
                      <Loader2
                        className="h-4 w-4 shrink-0 animate-spin"
                        style={{ color: previewPalette.primary }}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-medium">
                        {microcopy.loadingState || "Cargando información..."}
                      </span>
                    </div>
                  ) : null}

                  {previewMode === "waiting" ? (
                    <div
                      className="flex items-start gap-2.5 border p-3"
                      style={{
                        backgroundColor: previewPalette.surfaceElevated,
                        borderColor: previewPalette.accent,
                        borderRadius: `${surfaces.borderRadiusMd}px`,
                      }}
                    >
                      <Clock
                        className="mt-0.5 h-4 w-4 shrink-0"
                        style={{ color: previewPalette.accent }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-medium">
                          {microcopy.waitingState ||
                            "Procesando tu solicitud. Esto tomará unos segundos."}
                        </p>
                        <div
                          className="mt-2 h-1.5 w-full overflow-hidden rounded-full"
                          style={{ backgroundColor: previewPalette.border }}
                        >
                          <div
                            className="h-full w-2/3 rounded-full transition-all"
                            style={{ backgroundColor: previewPalette.primary }}
                          />
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {previewMode === "empty" ? (
                    <div
                      className="flex flex-col items-center border border-dashed px-3 py-5 text-center"
                      style={{
                        backgroundColor: previewPalette.surface,
                        borderColor: previewPalette.border,
                        borderRadius: `${surfaces.borderRadiusMd}px`,
                      }}
                    >
                      <Inbox
                        className="mb-2 h-5 w-5"
                        style={{ color: previewPalette.textSecondary }}
                        aria-hidden="true"
                      />
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: previewPalette.textSecondary }}
                      >
                        {microcopy.emptyState ||
                          "Aún no hay elementos registrados en esta sección."}
                      </p>
                    </div>
                  ) : null}

                  {previewMode === "cancel" ? (
                    <div
                      className="border p-3"
                      style={{
                        backgroundColor: previewPalette.surfaceElevated,
                        borderColor: previewPalette.warning,
                        borderRadius: `${surfaces.borderRadiusMd}px`,
                      }}
                    >
                      <p className="text-xs font-medium leading-relaxed">
                        {microcopy.cancellationPrompt ||
                          "¿Deseas cancelar esta operación?"}
                      </p>
                      <div className="mt-2.5 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewMode("default")}
                          className="px-2.5 py-1 text-[11px] font-medium"
                          style={{
                            borderRadius: `${surfaces.borderRadiusSm}px`,
                            color: previewPalette.textSecondary,
                            border: `1px solid ${previewPalette.border}`,
                          }}
                        >
                          Mantener
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewMode("empty")}
                          className="px-2.5 py-1 text-[11px] font-semibold"
                          style={{
                            borderRadius: `${surfaces.borderRadiusSm}px`,
                            backgroundColor: previewPalette.error,
                            color: "#FFFFFF",
                          }}
                        >
                          Confirmar
                        </button>
                      </div>
                    </div>
                  ) : null}

                  {previewMode === "error" ? (
                    <div
                      className="flex items-start gap-2.5 border p-3"
                      style={{
                        backgroundColor: `${previewPalette.error}18`,
                        borderColor: `${previewPalette.error}60`,
                        borderRadius: `${surfaces.borderRadiusMd}px`,
                      }}
                    >
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0"
                        style={{ color: previewPalette.error }}
                        aria-hidden="true"
                      />
                      <p className="text-xs leading-relaxed">
                        {microcopy.errorGeneric ||
                          "No se pudo completar la acción. Inténtalo nuevamente."}
                      </p>
                    </div>
                  ) : null}

                  {previewMode === "success" ? (
                    <div
                      className="flex items-center gap-2 border px-3 py-2.5"
                      style={{
                        backgroundColor: `${previewPalette.success}1A`,
                        borderColor: `${previewPalette.success}60`,
                        borderRadius: `${surfaces.borderRadiusMd}px`,
                      }}
                    >
                      <CheckCircle2
                        className="h-4 w-4 shrink-0"
                        style={{ color: previewPalette.success }}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-medium">
                        {microcopy.successToast ||
                          "Cambios guardados correctamente."}
                      </span>
                    </div>
                  ) : null}

                  {/* Interactive Primary & Secondary CTAs */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleRunInteractivePreview}
                      className="flex-1 px-3 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
                      style={{
                        backgroundColor: previewPalette.primary,
                        color: previewPalette.primaryForeground,
                        borderRadius: `${surfaces.borderRadiusMd}px`,
                      }}
                    >
                      {microcopy.primaryCta || "Continuar"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsSimulatingFlow(false);
                        setPreviewMode("cancel");
                      }}
                      className="px-3 py-2 text-xs font-medium transition-opacity hover:opacity-80"
                      style={{
                        backgroundColor: previewPalette.surface,
                        color: previewPalette.textPrimary,
                        border: `1px solid ${previewPalette.border}`,
                        borderRadius: `${surfaces.borderRadiusMd}px`,
                      }}
                    >
                      {microcopy.secondaryCta || "Volver atrás"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
