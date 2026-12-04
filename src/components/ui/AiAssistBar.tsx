import {
  AlertCircle,
  Check,
  ClipboardPaste,
  Copy,
  Eye,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { useState } from "react";
import type { DesignProject } from "../../types/design.ts";
import {
  buildSectionAiPrompt,
  type AiFlowContext,
  type AiSectionId,
  type AiSectionParseOutcome,
} from "../../utils/aiPromptHelper.ts";
import { StudioTextarea } from "./StudioPrimitives.tsx";

export interface AiAssistBarProps<T> {
  project: DesignProject;
  section: AiSectionId;
  sectionLabel: string;
  flowContext?: AiFlowContext;
  parseResponse: (raw: string) => AiSectionParseOutcome<T>;
  onApply: (data: T) => void;
  className?: string;
}

export function AiAssistBar<T>({
  project,
  section,
  sectionLabel,
  flowContext,
  parseResponse,
  onApply,
  className = "",
}: AiAssistBarProps<T>) {
  const [copied, setCopied] = useState(false);
  const [showPastePanel, setShowPastePanel] = useState(false);
  const [showPromptPreview, setShowPromptPreview] = useState(false);
  const [pastedText, setPastedText] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const promptText = buildSectionAiPrompt(project, section, flowContext);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setShowPromptPreview(true);
      setFeedback({
        type: "error",
        message:
          "No se pudo copiar automáticamente. Copiá el texto desde la vista previa del prompt.",
      });
    }
  };

  const handleApplyPasted = () => {
    setFeedback(null);
    const outcome = parseResponse(pastedText);
    if (!outcome.ok) {
      setFeedback({ type: "error", message: outcome.error });
      return;
    }

    onApply(outcome.data);
    setPastedText("");
    setShowPastePanel(false);
    setFeedback({
      type: "success",
      message: `Listo: se auto-rellenaron ${outcome.appliedCount} ${
        outcome.appliedCount === 1 ? "dato" : "datos"
      } en ${sectionLabel}.`,
    });
    window.setTimeout(() => setFeedback(null), 5000);
  };

  return (
    <div
      className={`mb-5 rounded-[8px] border border-[#E2CCFF] bg-[#FAF6FF] px-4 py-3 print:hidden ${className}`}
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] border border-[#D4B2FF] bg-[#F2E5FF] text-[#7C3AED]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#1E1E1E]">
              Asistente IA para {sectionLabel}
            </p>
            <p className="text-[11px] leading-relaxed text-[#5C5C5C]">
              1. Copiá el prompt (pide 3 ejemplos según tu negocio) · 2. Cuando
              elijas uno, pegá el JSON de respuesta para auto-rellenar todo.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
          <button
            type="button"
            onClick={handleCopyPrompt}
            className={`preserve-colors inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              copied
                ? "border-[#14AE5C] bg-[#14AE5C] text-white"
                : "border-[#9747FF] bg-[#9747FF] text-white hover:bg-[#8233EB]"
            }`}
          >
            {copied ? (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {copied ? "Prompt copiado" : "Copiar prompt IA"}
          </button>

          <button
            type="button"
            onClick={() => {
              setShowPastePanel((prev) => !prev);
              setShowPromptPreview(false);
              setFeedback(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              showPastePanel
                ? "border-[#0D99FF] bg-[#E5F4FF] text-[#005BB5]"
                : "border-[#DCDCDC] bg-white text-[#1E1E1E] hover:border-[#C4C4C4] hover:bg-[#F5F5F5]"
            }`}
          >
            <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
            Pegar respuesta
          </button>

          <button
            type="button"
            onClick={() => {
              setShowPromptPreview((prev) => !prev);
              setShowPastePanel(false);
            }}
            title="Ver texto completo del prompt"
            aria-label="Ver texto completo del prompt"
            className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] border border-[#DCDCDC] bg-white text-[#666666] transition-colors hover:border-[#C4C4C4] hover:bg-[#F5F5F5] hover:text-[#1E1E1E]"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback ? (
        <div
          className={`mt-3 flex items-center gap-2 rounded-[4px] border px-3 py-2 text-xs ${
            feedback.type === "success"
              ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
              : "border-rose-400/30 bg-rose-400/10 text-rose-200"
          }`}
          role="status"
        >
          {feedback.type === "success" ? (
            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.message}</span>
        </div>
      ) : null}

      {/* Prompt Preview */}
      {showPromptPreview ? (
        <div className="mt-3 rounded-[4px] border border-white/[0.10] bg-[#070a10] p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              Vista previa del prompt generado
            </span>
            <button
              type="button"
              onClick={() => setShowPromptPreview(false)}
              className="text-zinc-400 hover:text-zinc-200"
              aria-label="Cerrar vista previa"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <pre className="max-h-56 overflow-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-zinc-300">
            {promptText}
          </pre>
        </div>
      ) : null}

      {/* Paste & Auto-fill Panel */}
      {showPastePanel ? (
        <div className="mt-3 space-y-2.5 rounded-[4px] border border-white/[0.10] bg-[#070a10]/90 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-zinc-200">
              Pegá acá la respuesta JSON de la IA (aunque venga rodeada de texto)
            </span>
            <button
              type="button"
              onClick={() => setShowPastePanel(false)}
              className="text-zinc-400 hover:text-zinc-200"
              aria-label="Cerrar panel de pegado"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <StudioTextarea
            rows={5}
            value={pastedText}
            onChange={(event) => setPastedText(event.target.value)}
            placeholder='Pegá aquí el bloque ```json { ... } ``` que te devolvió la IA en el Paso 2...'
            className="font-mono text-xs"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setPastedText("");
                setShowPastePanel(false);
              }}
              className="rounded-[4px] border border-white/[0.10] px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/[0.06]"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleApplyPasted}
              disabled={!pastedText.trim()}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-emerald-400/35 bg-emerald-400/15 px-3 py-1.5 text-xs font-medium text-emerald-100 transition-colors hover:bg-emerald-400/25 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
              Auto-rellenar campos
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
