import {
  AlertCircle,
  Check,
  FileJson,
  FolderPlus,
  Globe,
  Smartphone,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { TEMPLATE_METADATA } from "../data/templates.ts";
import type {
  DesignProject,
  ProjectScope,
  TemplateId,
} from "../types/design.ts";
import {
  FieldLabel,
  ScopeBadge,
  StudioInput,
  StudioTextarea,
} from "./ui/StudioPrimitives.tsx";

export type ProjectModalTab = "create" | "import";

export interface ProjectModalProps {
  isOpen: boolean;
  initialTab?: ProjectModalTab;
  onClose: () => void;
  onCreateProject: (
    name: string,
    templateId: TemplateId,
    scopes: ProjectScope[],
  ) => void;
  onImportProjectJson: (
    raw: string,
  ) => { ok: true; project: DesignProject } | { ok: false; error: string };
}

const SCOPE_OPTIONS: readonly {
  id: ProjectScope;
  label: string;
  description: string;
  icon: typeof Sparkles;
}[] = [
  {
    id: "brand",
    label: "Marca",
    description: "Identidad, voz, paleta y tipografía",
    icon: Sparkles,
  },
  {
    id: "web",
    label: "Web",
    description: "Retícula, breakpoints y estados desktop",
    icon: Globe,
  },
  {
    id: "app",
    label: "App",
    description: "HIG/Material, gestos y áreas seguras",
    icon: Smartphone,
  },
];

export function ProjectModal({
  isOpen,
  initialTab = "create",
  onClose,
  onCreateProject,
  onImportProjectJson,
}: ProjectModalProps) {
  const titleId = useId();
  const nameInputId = useId();
  const jsonInputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<ProjectModalTab>(initialTab);
  const [projectName, setProjectName] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] =
    useState<TemplateId>("general");
  const [selectedScopes, setSelectedScopes] = useState<ProjectScope[]>([
    "brand",
    "web",
    "app",
  ]);
  const [createError, setCreateError] = useState<string | null>(null);
  const [rawJson, setRawJson] = useState("");
  const [importFileName, setImportFileName] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setActiveTab(initialTab);
    setProjectName("");
    setSelectedTemplateId("general");
    const defaultMeta = TEMPLATE_METADATA.find((t) => t.id === "general");
    setSelectedScopes(
      defaultMeta ? [...defaultMeta.recommendedScopes] : ["brand", "web", "app"],
    );
    setCreateError(null);
    setRawJson("");
    setImportFileName(null);
    setImportError(null);
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleSelectTemplate = (templateId: TemplateId) => {
    setSelectedTemplateId(templateId);
    const meta = TEMPLATE_METADATA.find((item) => item.id === templateId);
    if (meta) {
      setSelectedScopes([...meta.recommendedScopes]);
    }
    setCreateError(null);
  };

  const handleToggleScope = (scope: ProjectScope) => {
    setCreateError(null);
    setSelectedScopes((prev) => {
      if (prev.includes(scope)) {
        if (prev.length === 1) {
          setCreateError("Debes mantener al menos un alcance activo.");
          return prev;
        }
        return prev.filter((item) => item !== scope);
      }
      return [...prev, scope];
    });
  };

  const handleCreateSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = projectName.trim();
    if (!trimmed) {
      setCreateError("Ingresa un nombre para el nuevo proyecto.");
      return;
    }
    if (selectedScopes.length === 0) {
      setCreateError("Selecciona al menos un alcance (Marca, Web o App).");
      return;
    }
    onCreateProject(trimmed, selectedTemplateId, selectedScopes);
    onClose();
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      const content = await file.text();
      setImportFileName(file.name);
      setRawJson(content);
    } catch {
      setImportError("No se pudo leer el archivo seleccionado.");
    }
  };

  const handleImportSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setImportError(null);

    if (!rawJson.trim()) {
      setImportError("Selecciona un archivo .json o pega el contenido JSON.");
      return;
    }

    const result = onImportProjectJson(rawJson);
    if (!result.ok) {
      setImportError(result.error);
      return;
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="liquid-glass flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[10px]">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
          <div>
            <h2
              id={titleId}
              className="text-base font-semibold tracking-tight text-zinc-100"
            >
              Gestión de Proyectos
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Crea un nuevo sistema desde una plantilla curada o importa un respaldo JSON.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[4px] p-1.5 text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-white/30"
            aria-label="Cerrar ventana"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-white/[0.08] bg-white/[0.02] px-6 py-2.5">
          <button
            type="button"
            onClick={() => {
              setActiveTab("create");
              setCreateError(null);
            }}
            className={`inline-flex items-center gap-2 rounded-[4px] border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              activeTab === "create"
                ? "border-white/25 bg-white/[0.10] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                : "border-transparent text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200"
            }`}
          >
            <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
            Nuevo proyecto
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("import");
              setImportError(null);
            }}
            className={`inline-flex items-center gap-2 rounded-[4px] border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              activeTab === "import"
                ? "border-white/25 bg-white/[0.10] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                : "border-transparent text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200"
            }`}
          >
            <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
            Importar JSON
          </button>
        </div>

        {/* Body */}
        {activeTab === "create" ? (
          <form
            onSubmit={handleCreateSubmit}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
              {/* Project Name */}
              <div>
                <FieldLabel
                  htmlFor={nameInputId}
                  label="Nombre del proyecto"
                  required
                  hint="Puedes editarlo en cualquier momento desde el módulo Brief y Alcance."
                />
                <StudioInput
                  id={nameInputId}
                  type="text"
                  value={projectName}
                  onChange={(event) => {
                    setProjectName(event.target.value);
                    if (createError) {
                      setCreateError(null);
                    }
                  }}
                  placeholder="Ej. Aura Movilidad, Nova Pay, Estudio Norte"
                  autoFocus
                />
              </div>

              {/* Template Selector */}
              <div>
                <FieldLabel
                  label="Plantilla inicial"
                  hint="Al elegir una plantilla se preconfiguran los alcances sugeridos, paletas y roles iniciales."
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {TEMPLATE_METADATA.map((template) => {
                    const isSelected = selectedTemplateId === template.id;
                    return (
                      <button
                        key={template.id}
                        type="button"
                        onClick={() => handleSelectTemplate(template.id)}
                        className={`group flex flex-col justify-between rounded-[4px] border p-3.5 text-left transition-all ${
                          isSelected
                            ? "border-white/35 bg-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
                            : "border-white/[0.08] bg-white/[0.025] hover:border-white/[0.18] hover:bg-white/[0.05]"
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-zinc-100">
                                {template.title}
                              </span>
                            </div>
                            <span className="shrink-0 rounded-[3px] border border-white/[0.10] bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-zinc-300">
                              {template.badge}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                            {template.description}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-2.5">
                          <div className="flex flex-wrap gap-1">
                            {template.recommendedScopes.map((scope) => (
                              <ScopeBadge key={scope} scope={scope} size="sm" />
                            ))}
                          </div>
                          <div
                            className="flex items-center gap-1"
                            aria-hidden="true"
                          >
                            {template.previewColors.map((hex, index) => (
                              <span
                                key={`${template.id}-${index}`}
                                className="h-3 w-3 rounded-[2px] border border-white/20"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Scope Multi-toggle */}
              <div>
                <FieldLabel
                  label="Alcance del proyecto"
                  required
                  hint="Personaliza qué dimensiones cubrirá este sistema (al menos una obligatoria)."
                />
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {SCOPE_OPTIONS.map((option) => {
                    const isActive = selectedScopes.includes(option.id);
                    const Icon = option.icon;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => handleToggleScope(option.id)}
                        aria-pressed={isActive}
                        className={`flex items-start gap-2.5 rounded-[4px] border p-3 text-left transition-all ${
                          isActive
                            ? "border-white/35 bg-white/[0.08] text-zinc-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                            : "border-white/[0.08] bg-white/[0.025] text-zinc-400 hover:border-white/[0.18] hover:text-zinc-200"
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border ${
                            isActive
                              ? "border-white/60 bg-white text-[#06080b]"
                              : "border-white/[0.18] bg-white/[0.03] text-transparent"
                          }`}
                        >
                          <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-semibold">
                            <Icon
                              className={`h-3.5 w-3.5 ${
                                isActive ? "text-zinc-100" : "text-zinc-400"
                              }`}
                              aria-hidden="true"
                            />
                            <span>{option.label}</span>
                          </div>
                          <p className="mt-0.5 text-[11px] leading-snug text-zinc-400">
                            {option.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {createError ? (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-[4px] border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                  <span>{createError}</span>
                </div>
              ) : null}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2.5 border-t border-white/[0.08] bg-white/[0.02] px-6 py-3.5">
              <button
                type="button"
                onClick={onClose}
                className="liquid-glass-btn px-4 py-2 text-xs font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="liquid-glass-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold"
              >
                <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
                Crear proyecto
              </button>
            </div>
          </form>
        ) : (
          <form
            onSubmit={handleImportSubmit}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              <div>
                <FieldLabel
                  label="Archivo de respaldo (.json)"
                  hint="Selecciona un archivo exportado desde Design Studio para cargarlo como un nuevo proyecto."
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center gap-2 rounded-[4px] border border-dashed border-white/[0.16] bg-white/[0.02] px-4 py-7 text-center transition-colors hover:border-white/35 hover:bg-white/[0.05]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-white/[0.12] bg-white/[0.05] text-zinc-200">
                    <Upload className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="text-xs font-medium text-zinc-200">
                    {importFileName
                      ? `Archivo cargado: ${importFileName}`
                      : "Haz clic para seleccionar un archivo .json"}
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Se validará la estructura completa del proyecto antes de importarlo.
                  </p>
                </button>
              </div>

              <div>
                <FieldLabel
                  htmlFor={jsonInputId}
                  label="O pega el contenido JSON directamente"
                />
                <StudioTextarea
                  id={jsonInputId}
                  rows={6}
                  value={rawJson}
                  onChange={(event) => {
                    setRawJson(event.target.value);
                    if (importError) {
                      setImportError(null);
                    }
                  }}
                  placeholder='{ "id": "proj-...", "name": "Mi Sistema", ... }'
                  className="font-mono text-xs"
                />
              </div>

              {importError ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-[4px] border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                  <span>{importError}</span>
                </div>
              ) : null}
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-white/[0.08] bg-white/[0.02] px-6 py-3.5">
              <button
                type="button"
                onClick={onClose}
                className="liquid-glass-btn px-4 py-2 text-xs font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="liquid-glass-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold"
              >
                <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
                Importar proyecto
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
