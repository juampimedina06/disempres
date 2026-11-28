import { ArrowLeft, ArrowRight, BookOpen, Menu } from "lucide-react";
import { useCallback, useState } from "react";
import { ProjectModal } from "./components/ProjectModal.tsx";
import type { ProjectModalTab } from "./components/ProjectModal.tsx";
import { Sidebar } from "./components/Sidebar.tsx";
import { ScopeBadge } from "./components/ui/StudioPrimitives.tsx";
import { BibleModule } from "./modules/BibleModule.tsx";
import { BrandModule } from "./modules/BrandModule.tsx";
import { BriefModule } from "./modules/BriefModule.tsx";
import { FlowsModule } from "./modules/FlowsModule.tsx";
import { ReferencesModule } from "./modules/ReferencesModule.tsx";
import { UxPatternsModule } from "./modules/UxPatternsModule.tsx";
import { useProjectStore } from "./store/useProjectStore.ts";
import type { ProjectUpdater } from "./store/useProjectStore.ts";
import type { ModuleId } from "./types/design.ts";

interface ModuleHeaderMeta {
  title: string;
  subtitle: string;
}

const MODULE_ORDER: readonly ModuleId[] = [
  "brief",
  "brand",
  "ux",
  "flows",
  "references",
  "bible",
];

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

  const handleNavigateModule = useCallback((nextModule: ModuleId) => {
    setActiveModule(nextModule);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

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
  const currentIndex = MODULE_ORDER.indexOf(activeModule);
  const previousModule = currentIndex > 0 ? MODULE_ORDER[currentIndex - 1] : null;
  const nextModule =
    currentIndex < MODULE_ORDER.length - 1 ? MODULE_ORDER[currentIndex + 1] : null;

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
          <BrandModule
            project={activeProject}
            onUpdate={handleUpdateActiveProject}
          />
        );
      case "ux":
        return (
          <UxPatternsModule
            project={activeProject}
            onUpdate={handleUpdateActiveProject}
          />
        );
      case "flows":
        return (
          <FlowsModule
            project={activeProject}
            onUpdate={handleUpdateActiveProject}
          />
        );
      case "references":
        return (
          <ReferencesModule
            project={activeProject}
            onUpdate={handleUpdateActiveProject}
          />
        );
      case "bible":
        return (
          <BibleModule
            project={activeProject}
            onNavigate={handleNavigateModule}
          />
        );
    }
  };

  return (
    <div className="relative flex min-h-screen text-zinc-100 print:block print:bg-white print:text-slate-900">
      {/* Fixed ambient atmospheric light field behind translucent glass surfaces */}
      <div className="studio-ambient-field no-print print:hidden" aria-hidden="true" />

      <Sidebar
        projects={projects}
        activeProject={activeProject}
        activeModule={activeModule}
        onSelectModule={handleNavigateModule}
        onSelectProject={selectProject}
        onOpenProjectModal={handleOpenProjectModal}
        onDuplicateProject={duplicateProject}
        onDeleteProject={deleteProject}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Sticky Liquid Glass Top Header */}
        <header className="no-print print:hidden liquid-glass sticky top-0 z-30 rounded-none border-0 border-b border-white/[0.10]">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMobileSidebarOpen(true)}
                className="liquid-glass-btn inline-flex h-9 w-9 shrink-0 items-center justify-center lg:hidden"
                aria-label="Abrir menú lateral"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-base font-semibold tracking-tight text-zinc-100 sm:text-lg">
                    {currentMeta.title}
                  </h1>
                  <span className="hidden text-zinc-600 sm:inline">/</span>
                  <span className="hidden truncate font-mono text-xs font-medium text-zinc-400 sm:inline">
                    {activeProject.name}
                  </span>
                </div>
                <p className="hidden truncate text-xs text-zinc-400 sm:block">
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
                  onClick={() => handleNavigateModule("bible")}
                  className="liquid-glass-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Design Bible</span>
                </button>
              ) : null}
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-8 sm:py-10 print:max-w-none print:px-0 print:py-0">
          {renderActiveModule()}

          {/* Workflow Stepper Footer Navigation */}
          <nav
            aria-label="Navegación secuencial de módulos"
            className="no-print print:hidden mt-12 flex flex-col gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between"
          >
            {previousModule ? (
              <button
                type="button"
                onClick={() => handleNavigateModule(previousModule)}
                className="liquid-glass-btn inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium sm:justify-start"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                <span className="text-zinc-400">Módulo anterior:</span>
                <span className="font-semibold text-zinc-100">
                  {MODULE_META[previousModule].title}
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextModule ? (
              <button
                type="button"
                onClick={() => handleNavigateModule(nextModule)}
                className="liquid-glass-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium sm:justify-end"
              >
                <span className="text-zinc-200">Siguiente módulo:</span>
                <span className="font-semibold text-white">
                  {MODULE_META[nextModule].title}
                </span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <div />
            )}
          </nav>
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
