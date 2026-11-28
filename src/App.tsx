import {
  BookOpen,
  Bookmark,
  GitBranch,
  LayoutGrid,
  Menu,
  Palette,
} from "lucide-react";
import { useCallback, useState } from "react";
import { ProjectModal } from "./components/ProjectModal.tsx";
import type { ProjectModalTab } from "./components/ProjectModal.tsx";
import { Sidebar } from "./components/Sidebar.tsx";
import {
  EmptyPlaceholder,
  ScopeBadge,
} from "./components/ui/StudioPrimitives.tsx";
import { BriefModule } from "./modules/BriefModule.tsx";
import { useProjectStore } from "./store/useProjectStore.ts";
import type { ProjectUpdater } from "./store/useProjectStore.ts";
import type { ModuleId } from "./types/design.ts";

interface ModuleHeaderMeta {
  title: string;
  subtitle: string;
}

const MODULE_META: Record<ModuleId, ModuleHeaderMeta> = {
  brief: {
    title: "Brief y Alcance",
    subtitle: "Fundamento estratégico, alcance de plataformas y roles de usuario.",
  },
  brand: {
    title: "Identidad y Dirección de Arte",
    subtitle: "Personalidad, microcopy, logotipo, paleta WCAG, tipografía y superficies.",
  },
  ux: {
    title: "Patrones UX y Plataformas",
    subtitle: "Reglas de navegación, estados del sistema y especificaciones Web / Mobile.",
  },
  flows: {
    title: "Flujos y Pantallas por Rol",
    subtitle: "Mapa de pantallas clave, elementos y estados organizados por perfil.",
  },
  references: {
    title: "Hub de Referencias",
    subtitle: "Directorio curado de inspiración e índice personal de referencias.",
  },
  bible: {
    title: "Design Bible",
    subtitle: "Especificación consolidada y exportación a Markdown, CSS y JSON.",
  },
};

export function App() {
  const {
    projects,
    activeProject,
    selectProject,
    createProject,
    duplicateProject,
    deleteProject,
    updateProject,
    importProjectJson,
  } = useProjectStore();

  const [activeModule, setActiveModule] = useState<ModuleId>("brief");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [projectModal, setProjectModal] = useState<{
    isOpen: boolean;
    tab: ProjectModalTab;
  }>({
    isOpen: false,
    tab: "create",
  });

  const handleOpenProjectModal = useCallback((tab: ProjectModalTab) => {
    setIsMobileSidebarOpen(false);
    setProjectModal({ isOpen: true, tab });
  }, []);

  const handleCloseProjectModal = useCallback(() => {
    setProjectModal((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const handleUpdateActiveProject = useCallback(
    (updater: ProjectUpdater) => {
      updateProject(activeProject.id, updater);
    },
    [activeProject.id, updateProject],
  );

  const currentMeta = MODULE_META[activeModule];

  const renderActiveModule = () => {
    switch (activeModule) {
      case "brief":
        return (
          <BriefModule
            project={activeProject}
            onUpdateProject={handleUpdateActiveProject}
          />
        );
      case "brand":
        return (
          <EmptyPlaceholder
            icon={<Palette className="h-6 w-6" aria-hidden="true" />}
            badge="Próximo módulo"
            title="Identidad y Dirección de Arte"
            description="Aquí podrás configurar personalidad de marca, microcopy, logotipo, paleta de colores con verificador WCAG en vivo, escala tipográfica, superficies e iconografía."
          />
        );
      case "ux":
        return (
          <EmptyPlaceholder
            icon={<LayoutGrid className="h-6 w-6" aria-hidden="true" />}
            badge="Próximo módulo"
            title="Patrones UX y Especificaciones de Plataforma"
            description="Aquí definirás patrones compartidos de navegación, overlays, carga, errores, háptica y reglas específicas para Web y aplicaciones móviles."
          />
        );
      case "flows":
        return (
          <EmptyPlaceholder
            icon={<GitBranch className="h-6 w-6" aria-hidden="true" />}
            badge="Próximo módulo"
            title="Flujos y Pantallas por Rol"
            description="Aquí construirás los recorridos y pantallas clave a partir de los roles definidos en Brief y Alcance."
          />
        );
      case "references":
        return (
          <EmptyPlaceholder
            icon={<Bookmark className="h-6 w-6" aria-hidden="true" />}
            badge="Próximo módulo"
            title="Hub de Referencias Curadas"
            description="Aquí explorarás el directorio de sitios y aplicaciones de referencia y organizarás tus propios enlaces anotados por sección."
          />
        );
      case "bible":
        return (
          <EmptyPlaceholder
            icon={<BookOpen className="h-6 w-6" aria-hidden="true" />}
            badge="Próximo módulo"
            title="Design Bible y Exportadores"
            description="Aquí visualizarás la especificación completa de tu sistema y podrás copiar o descargar Markdown para IA, tokens CSS y respaldo JSON."
          />
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-[#0b0d12] text-slate-100">
      <Sidebar
        projects={projects}
        activeProject={activeProject}
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        onSelectProject={selectProject}
        onOpenProjectModal={handleOpenProjectModal}
        onDuplicateProject={duplicateProject}
        onDeleteProject={deleteProject}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Header */}
        <header className="no-print sticky top-0 z-30 border-b border-[#232a3a] bg-[#0b0d12]/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMobileSidebarOpen(true)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#232a3a] bg-[#131720] text-slate-300 transition-colors hover:bg-[#1c2230] hover:text-slate-100 lg:hidden"
                aria-label="Abrir menú lateral"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-base font-semibold tracking-tight text-slate-100 sm:text-lg">
                    {currentMeta.title}
                  </h1>
                  <span className="hidden text-slate-600 sm:inline">/</span>
                  <span className="hidden truncate text-xs font-medium text-slate-400 sm:inline">
                    {activeProject.name}
                  </span>
                </div>
                <p className="hidden truncate text-xs text-slate-400 sm:block">
                  {currentMeta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <div className="hidden items-center gap-1.5 md:flex">
                {activeProject.scopes.map((scope) => (
                  <ScopeBadge key={scope} scope={scope} size="sm" />
                ))}
              </div>

              {activeModule !== "bible" ? (
                <button
                  type="button"
                  onClick={() => setActiveModule("bible")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-indigo-200 transition-colors hover:bg-indigo-500/25 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Design Bible</span>
                </button>
              ) : null}
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {renderActiveModule()}
        </main>
      </div>

      <ProjectModal
        isOpen={projectModal.isOpen}
        initialTab={projectModal.tab}
        onClose={handleCloseProjectModal}
        onCreateProject={createProject}
        onImportProjectJson={importProjectJson}
      />
    </div>
  );
}
