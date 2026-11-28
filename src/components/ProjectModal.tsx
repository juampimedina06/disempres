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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#232a3a] bg-[#131720] shadow-2xl shadow-black/60">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#232a3a] px-6 py-4">
          <div>
            <h2
              id={titleId}
              className="text-base font-semibold tracking-tight text-slate-100"
            >
              Gestión de Proyectos
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Crea un nuevo sistema desde una plantilla curada o importa un respaldo JSON.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-[#1c2230] hover:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            aria-label="Cerrar ventana"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-[#232a3a] bg-[#0f131b] px-6 py-2.5">
          <button
            type="button"
            onClick={() => {
              setActiveTab("create");
              setCreateError(null);
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
              activeTab === "create"
                ? "bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-500/40"
                : "text-slate-400 hover:bg-[#1c2230] hover:text-slate-200"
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
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
              activeTab === "import"
                ? "bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-500/40"
                : "text-slate-400 hover:bg-[#1c2230] hover:text-slate-200"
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
                        className={`group flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all ${
                          isSelected
                            ? "border-indigo-500/70 bg-indigo-500/10 ring-1 ring-indigo-500/30"
                            : "border-[#232a3a] bg-[#0b0d12] hover:border-[#334155] hover:bg-[#10141d]"
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-slate-100">
                                {template.title}
                              </span>
                            </div>
                            <span className="shrink-0 rounded-full border border-[#232a3a] bg-[#1c2230] px-2 py-0.5 text-[10px] font-medium text-slate-300">
                              {template.badge}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                            {template.description}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#232a3a]/70 pt-2.5">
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
                                className="h-3.5 w-3.5 rounded-full border border-white/15"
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
                        className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all ${
                          isActive
                            ? "border-indigo-500/60 bg-[#1c2230] text-slate-100"
                            : "border-[#232a3a] bg-[#0b0d12] text-slate-400 hover:border-[#334155] hover:text-slate-200"
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                            isActive
                              ? "border-indigo-400 bg-indigo-500 text-white"
                              : "border-[#334155] bg-[#131720] text-transparent"
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-semibold">
                            <Icon className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
                            <span>{option.label}</span>
                          </div>
                          <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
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
                  className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                  <span>{createError}</span>
                </div>
              ) : null}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2.5 border-t border-[#232a3a] bg-[#0f131b] px-6 py-3.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#232a3a] bg-[#131720] px-4 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-[#1c2230] hover:text-slate-100"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/50"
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
                  className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#334155] bg-[#0b0d12] px-4 py-7 text-center transition-colors hover:border-indigo-500/60 hover:bg-[#10141d]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#232a3a] bg-[#1c2230] text-indigo-400">
                    <Upload className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="text-xs font-medium text-slate-200">
                    {importFileName
                      ? `Archivo cargado: ${importFileName}`
                      : "Haz clic para seleccionar un archivo .json"}
                  </div>
                  <p className="text-[11px] text-slate-400">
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
                  className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                  <span>{importError}</span>
                </div>
              ) : null}
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#232a3a] bg-[#0f131b] px-6 py-3.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#232a3a] bg-[#131720] px-4 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-[#1c2230] hover:text-slate-100"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/50"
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
