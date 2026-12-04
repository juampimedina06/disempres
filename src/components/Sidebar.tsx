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
    <div className="flex h-full flex-col border-r border-[#E5E5E5] bg-white">
      {/* Brand Header (Figma Light File Panel Top) */}
      <div className="flex items-center justify-between border-b border-[#EFEFEF] px-3.5 py-3">
        <div className="flex items-center gap-2.5">
          <div className="preserve-colors flex h-7 w-7 items-center justify-center rounded-[7px] bg-[#1E1E1E] text-white shadow-xs">
            <Compass className="h-4 w-4 text-[#0D99FF]" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[13px] font-semibold tracking-tight text-[#1E1E1E]">
                Design Studio
              </span>
              <span className="rounded-[4px] border border-[#E5E5E5] bg-[#F5F5F5] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-[#666666]">
                Figma
              </span>
            </div>
            <p className="text-[11px] text-[#757575]">
              Sistema de Diseño
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-[5px] p-1.5 text-[#666666] transition-colors hover:bg-[#F5F5F5] hover:text-[#1E1E1E] lg:hidden"
          aria-label="Cerrar menú lateral"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Project Switcher & Quick Actions */}
      <div className="border-b border-[#EFEFEF] px-3.5 py-3.5">
        <label
          htmlFor="sidebar-project-select"
          className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.08em] text-[#757575]"
        >
          Archivo / Proyecto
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
            className="liquid-glass-btn-primary inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Nuevo
          </button>
          <button
            type="button"
            onClick={() => onDuplicateProject(activeProject.id)}
            className="liquid-glass-btn inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            Duplicar
          </button>
          <button
            type="button"
            onClick={() => onOpenProjectModal("import")}
            className="liquid-glass-btn inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium"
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
            className="liquid-glass-btn inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Eliminar
          </button>
        </div>

        {confirmingDelete && canDelete ? (
          <div
            role="alert"
            className="mt-2.5 rounded-[4px] border border-rose-400/30 bg-rose-500/[0.08] p-2.5"
          >
            <p className="text-[11px] leading-snug text-rose-200">
              ¿Eliminar <strong className="font-semibold">{activeProject.name}</strong>? Esta acción no se puede deshacer.
            </p>
            <div className="mt-2 flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="liquid-glass-btn px-2 py-1 text-[11px] font-medium"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmingDelete(false);
                  onDeleteProject(activeProject.id);
                }}
                className="rounded-[3px] border border-rose-400/40 bg-rose-500/80 px-2 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-rose-500"
              >
                Confirmar
              </button>
            </div>
          </div>
        ) : null}

        {/* Overall Completion */}
        <div className="mt-4 border-t border-white/[0.08] pt-3.5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-400">
              Progreso general
            </span>
            <span className="font-mono text-xs font-semibold tabular-nums text-zinc-100">
              {overallCompletion}%
            </span>
          </div>
          <ProgressBar value={overallCompletion} size="sm" />
        </div>
      </div>

      {/* Navigation Modules (Figma Light Pages List) */}
      <nav
        aria-label="Módulos del estudio"
        className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3"
      >
        <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#757575]">
          Páginas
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
              className={`group flex w-full items-center justify-between gap-2 rounded-[6px] border px-2.5 py-2 text-left transition-colors ${
                isActive
                  ? "border-[#BFE3FF] bg-[#E5F4FF] text-[#005BB5]"
                  : "border-transparent text-[#333333] hover:bg-[#F5F5F5] hover:text-[#1E1E1E]"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive
                      ? "text-[#0D99FF]"
                      : "text-[#808080] group-hover:text-[#333333]"
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-semibold">
                    {item.label}
                  </div>
                  <div
                    className={`truncate text-[10.5px] ${
                      isActive ? "text-[#2E7CC8]" : "text-[#7A7A7A]"
                    }`}
                  >
                    {item.shortHint}
                  </div>
                </div>
              </div>

              <span
                className={`shrink-0 rounded-[4px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                  item.id === "bible"
                    ? "border-[#BFE3FF] bg-[#E5F4FF] text-[#007BE5]"
                    : percent === 100
                      ? "border-[#BCEAD0] bg-[#E6F9EE] text-[#0F8A47]"
                      : "border-[#E5E5E5] bg-[#F5F5F5] text-[#666666]"
                }`}
              >
                {item.id === "bible" ? "Spec" : `${percent}%`}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Autosave Footer */}
      <div className="border-t border-[#EFEFEF] px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-[11px] text-[#666666]">
          <CheckCircle2
            className="h-3.5 w-3.5 shrink-0 text-[#14AE5C]"
            aria-hidden="true"
          />
          <span>Guardado local automático</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="no-print print:hidden relative z-20 hidden w-72 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen ? (
        <div className="no-print print:hidden fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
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
