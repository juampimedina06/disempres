import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  Compass,
  Copy,
  FileText,
  GitBranch,
  LayoutGrid,
  Palette,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { DesignProject, ModuleId } from "../types/design.ts";
import {
  getModuleCompletion,
  getOverallCompletion,
} from "../utils/completion.ts";
import type { ProjectModalTab } from "./ProjectModal.tsx";
import { ProgressBar, StudioSelect } from "./ui/StudioPrimitives.tsx";

export interface SidebarProps {
  projects: DesignProject[];
  activeProject: DesignProject;
  activeModule: ModuleId;
  onSelectModule: (moduleId: ModuleId) => void;
  onSelectProject: (projectId: string) => void;
  onOpenProjectModal: (tab: ProjectModalTab) => void;
  onDuplicateProject: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItemConfig {
  id: ModuleId;
  label: string;
  shortHint: string;
  icon: typeof FileText;
}

const NAV_ITEMS: readonly NavItemConfig[] = [
  {
    id: "brief",
    label: "Brief y Alcance",
    shortHint: "Visión, alcance y roles",
    icon: FileText,
  },
  {
    id: "brand",
    label: "Identidad y Arte",
    shortHint: "Color, tipo y superficies",
    icon: Palette,
  },
  {
    id: "ux",
    label: "Patrones UX",
    shortHint: "Estados y plataformas",
    icon: LayoutGrid,
  },
  {
    id: "flows",
    label: "Flujos y Pantallas",
    shortHint: "Recorridos por rol",
    icon: GitBranch,
  },
  {
    id: "references",
    label: "Referencias",
    shortHint: "Directorio e inspiración",
    icon: Bookmark,
  },
  {
    id: "bible",
    label: "Design Bible",
    shortHint: "Vista final y exportación",
    icon: BookOpen,
  },
];

export function Sidebar({
  projects,
  activeProject,
  activeModule,
  onSelectModule,
  onSelectProject,
  onOpenProjectModal,
  onDuplicateProject,
  onDeleteProject,
  isMobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    setConfirmingDelete(false);
  }, [activeProject.id]);

  const moduleCompletion = getModuleCompletion(activeProject);
  const overallCompletion = getOverallCompletion(activeProject);
  const canDelete = projects.length > 1;

  const handleSelectNav = (moduleId: ModuleId) => {
    onSelectModule(moduleId);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-[#232a3a] bg-[#0e1118]">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-[#232a3a] px-4 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#232a3a] bg-[#1c2230] text-indigo-400">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight text-slate-100">
                Design Studio
              </span>
              <span className="rounded-full border border-[#232a3a] bg-[#131720] px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                Local-First
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Definición de Diseño
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-[#1c2230] hover:text-slate-100 lg:hidden"
          aria-label="Cerrar menú lateral"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Project Switcher & Quick Actions */}
      <div className="border-b border-[#232a3a] px-4 py-4">
        <label
          htmlFor="sidebar-project-select"
          className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-slate-400"
        >
          Proyecto activo
        </label>
        <StudioSelect
          id="sidebar-project-select"
          value={activeProject.id}
          onChange={(event) => onSelectProject(event.target.value)}
          className="py-2 text-xs font-medium"
          aria-label="Seleccionar proyecto activo"
        >
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </StudioSelect>

        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onOpenProjectModal("create")}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1.5 text-[11px] font-medium text-indigo-200 transition-colors hover:bg-indigo-500/25"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Nuevo
          </button>
          <button
            type="button"
            onClick={() => onDuplicateProject(activeProject.id)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#232a3a] bg-[#131720] px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:bg-[#1c2230] hover:text-slate-100"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            Duplicar
          </button>
          <button
            type="button"
            onClick={() => onOpenProjectModal("import")}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#232a3a] bg-[#131720] px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:bg-[#1c2230] hover:text-slate-100"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Importar JSON
          </button>
          <button
            type="button"
            disabled={!canDelete}
            onClick={() => setConfirmingDelete(true)}
            title={
              canDelete
                ? "Eliminar proyecto activo"
                : "Debe existir al menos un proyecto en el estudio"
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#232a3a] bg-[#131720] px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#232a3a] disabled:hover:bg-[#131720] disabled:hover:text-slate-300"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Eliminar
          </button>
        </div>

        {confirmingDelete && canDelete ? (
          <div
            role="alert"
            className="mt-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-2.5"
          >
            <p className="text-[11px] leading-snug text-rose-200">
              ¿Eliminar <strong className="font-semibold">{activeProject.name}</strong>? Esta acción no se puede deshacer.
            </p>
            <div className="mt-2 flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="rounded-md border border-[#232a3a] bg-[#131720] px-2 py-1 text-[11px] font-medium text-slate-300 hover:bg-[#1c2230]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmingDelete(false);
                  onDeleteProject(activeProject.id);
                }}
                className="rounded-md bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-rose-500"
              >
                Confirmar
              </button>
            </div>
          </div>
        ) : null}

        {/* Overall Completion */}
        <div className="mt-4 rounded-xl border border-[#232a3a]/80 bg-[#131720] p-3">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-300">Progreso general</span>
            <span className="font-mono text-xs font-semibold tabular-nums text-indigo-300">
              {overallCompletion}%
            </span>
          </div>
          <ProgressBar value={overallCompletion} size="sm" />
        </div>
      </div>

      {/* Navigation Modules */}
      <nav
        aria-label="Módulos del estudio"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
      >
        <div className="px-2 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">
          Módulos
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          const percent =
            item.id === "bible"
              ? overallCompletion
              : moduleCompletion[item.id];

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={`group flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all ${
                isActive
                  ? "bg-[#1c2230] text-slate-50 ring-1 ring-indigo-500/40"
                  : "text-slate-400 hover:bg-[#131720] hover:text-slate-200"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive
                      ? "text-indigo-400"
                      : "text-slate-500 group-hover:text-slate-300"
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold">
                    {item.label}
                  </div>
                  <div className="truncate text-[11px] text-slate-500">
                    {item.shortHint}
                  </div>
                </div>
              </div>

              <span
                className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-medium tabular-nums ${
                  item.id === "bible"
                    ? "border border-indigo-500/30 bg-indigo-500/10 text-indigo-300"
                    : percent === 100
                      ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                      : "border border-[#232a3a] bg-[#0b0d12] text-slate-400"
                }`}
              >
                {item.id === "bible" ? "Spec" : `${percent}%`}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Autosave Footer */}
      <div className="border-t border-[#232a3a] px-4 py-3">
        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <CheckCircle2
            className="h-3.5 w-3.5 shrink-0 text-emerald-400"
            aria-hidden="true"
          />
          <span>Guardado automáticamente en navegador</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="no-print print:hidden hidden w-72 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen ? (
        <div className="no-print print:hidden fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw]">
            {sidebarContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}
