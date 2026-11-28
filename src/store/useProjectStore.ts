import { useCallback, useEffect, useState } from "react";
import { createEntityId, createProjectFromTemplate } from "../data/templates.ts";
import type {
  DesignProject,
  ProjectScope,
  TemplateId,
} from "../types/design.ts";
import { parseProjectFromJson, validateDesignProject } from "../utils/exporters.ts";

export const STORAGE_KEY = "design-studio.projects.v1";

export type ProjectUpdater =
  | Partial<DesignProject>
  | ((prev: DesignProject) => DesignProject);

interface PersistedStorePayload {
  activeProjectId: string;
  projects: DesignProject[];
}

function createDefaultStarterProject(): DesignProject {
  return createProjectFromTemplate("Mi Primer Sistema", "general");
}

function cloneProject(project: DesignProject): DesignProject {
  if (typeof globalThis.structuredClone === "function") {
    return globalThis.structuredClone(project);
  }
  return JSON.parse(JSON.stringify(project)) as DesignProject;
}

function readLocalStorageItem(key: string): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocalStorageItem(key: string, value: string): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private-mode errors to keep the local-first UI responsive.
  }
}

function loadInitialStore(): PersistedStorePayload {
  const raw = readLocalStorageItem(STORAGE_KEY);
  if (!raw) {
    const starter = createDefaultStarterProject();
    return {
      activeProjectId: starter.id,
      projects: [starter],
    };
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    let candidateProjects: unknown[] = [];
    let candidateActiveId: string | null = null;

    if (Array.isArray(parsed)) {
      candidateProjects = parsed;
    } else if (typeof parsed === "object" && parsed !== null) {
      const record = parsed as Record<string, unknown>;
      if (Array.isArray(record["projects"])) {
        candidateProjects = record["projects"];
      }
      if (typeof record["activeProjectId"] === "string") {
        candidateActiveId = record["activeProjectId"];
      }
    }

    const validProjects: DesignProject[] = [];
    for (const entry of candidateProjects) {
      const validated = validateDesignProject(entry);
      if (validated) {
        validProjects.push(validated);
      }
    }

    if (validProjects.length === 0) {
      const starter = createDefaultStarterProject();
      return {
        activeProjectId: starter.id,
        projects: [starter],
      };
    }

    const firstProject = validProjects[0];
    const hasActiveMatch =
      candidateActiveId !== null &&
      validProjects.some((project) => project.id === candidateActiveId);

    return {
      activeProjectId: hasActiveMatch && candidateActiveId
        ? candidateActiveId
        : firstProject?.id ?? "",
      projects: validProjects,
    };
  } catch {
    const starter = createDefaultStarterProject();
    return {
      activeProjectId: starter.id,
      projects: [starter],
    };
  }
}

export interface ProjectStoreApi {
  projects: DesignProject[];
  activeProject: DesignProject;
  activeProjectId: string;
  selectProject: (projectId: string) => void;
  createProject: (
    name: string,
    templateId: TemplateId,
    scopes?: ProjectScope[],
  ) => DesignProject;
  duplicateProject: (projectId: string) => DesignProject | null;
  deleteProject: (projectId: string) => void;
  updateProject: (projectId: string, updater: ProjectUpdater) => void;
  importProjectJson: (
    raw: string,
  ) => { ok: true; project: DesignProject } | { ok: false; error: string };
  resetActiveProject: () => void;
}

export function useProjectStore(): ProjectStoreApi {
  const [store, setStore] = useState<PersistedStorePayload>(() => loadInitialStore());

  useEffect(() => {
    writeLocalStorageItem(STORAGE_KEY, JSON.stringify(store));
  }, [store]);

  const selectProject = useCallback((projectId: string) => {
    setStore((prev) => {
      if (!prev.projects.some((project) => project.id === projectId)) {
        return prev;
      }
      if (prev.activeProjectId === projectId) {
        return prev;
      }
      return {
        ...prev,
        activeProjectId: projectId,
      };
    });
  }, []);

  const createProject = useCallback(
    (
      name: string,
      templateId: TemplateId,
      scopes?: ProjectScope[],
    ): DesignProject => {
      const created = createProjectFromTemplate(name, templateId, scopes);
      setStore((prev) => ({
        activeProjectId: created.id,
        projects: [created, ...prev.projects],
      }));
      return created;
    },
    [],
  );

  const duplicateProject = useCallback(
    (projectId: string): DesignProject | null => {
      const source = store.projects.find((project) => project.id === projectId);
      if (!source) {
        return null;
      }

      const now = new Date().toISOString();
      const copy: DesignProject = {
        ...cloneProject(source),
        id: createEntityId("proj"),
        name: `${source.name} (Copia)`,
        createdAt: now,
        updatedAt: now,
      };

      setStore((prev) => ({
        activeProjectId: copy.id,
        projects: [copy, ...prev.projects],
      }));

      return copy;
    },
    [store.projects],
  );

  const deleteProject = useCallback((projectId: string) => {
    setStore((prev) => {
      const remaining = prev.projects.filter(
        (project) => project.id !== projectId,
      );

      if (remaining.length === 0) {
        const starter = createDefaultStarterProject();
        return {
          activeProjectId: starter.id,
          projects: [starter],
        };
      }

      const nextActiveId =
        prev.activeProjectId === projectId
          ? remaining[0]?.id ?? prev.activeProjectId
          : prev.activeProjectId;

      return {
        activeProjectId: nextActiveId,
        projects: remaining,
      };
    });
  }, []);

  const updateProject = useCallback(
    (projectId: string, updater: ProjectUpdater) => {
      setStore((prev) => {
        let changed = false;
        const now = new Date().toISOString();

        const nextProjects = prev.projects.map((project) => {
          if (project.id !== projectId) {
            return project;
          }
          changed = true;
          const updated =
            typeof updater === "function"
              ? updater(project)
              : { ...project, ...updater };

          return {
            ...updated,
            id: project.id,
            createdAt: project.createdAt,
            updatedAt: now,
          };
        });

        if (!changed) {
          return prev;
        }

        return {
          ...prev,
          projects: nextProjects,
        };
      });
    },
    [],
  );

  const importProjectJson = useCallback(
    (
      raw: string,
    ): { ok: true; project: DesignProject } | { ok: false; error: string } => {
      const result = parseProjectFromJson(raw);
      if (!result.ok) {
        return result;
      }

      const existingIds = new Set(store.projects.map((project) => project.id));
      const now = new Date().toISOString();
      const imported: DesignProject = existingIds.has(result.project.id)
        ? {
            ...result.project,
            id: createEntityId("proj"),
            updatedAt: now,
          }
        : {
            ...result.project,
            updatedAt: now,
          };

      setStore((prev) => ({
        activeProjectId: imported.id,
        projects: [imported, ...prev.projects],
      }));

      return { ok: true, project: imported };
    },
    [store.projects],
  );

  const resetActiveProject = useCallback(() => {
    setStore((prev) => {
      const current =
        prev.projects.find((project) => project.id === prev.activeProjectId) ??
        prev.projects[0];

      if (!current) {
        const starter = createDefaultStarterProject();
        return {
          activeProjectId: starter.id,
          projects: [starter],
        };
      }

      const fresh = createProjectFromTemplate(
        current.name,
        current.templateId,
        current.scopes,
      );

      const resetProject: DesignProject = {
        ...fresh,
        id: current.id,
        createdAt: current.createdAt,
      };

      return {
        ...prev,
        projects: prev.projects.map((project) =>
          project.id === current.id ? resetProject : project,
        ),
      };
    });
  }, []);

  const activeProject =
    store.projects.find((project) => project.id === store.activeProjectId) ??
    store.projects[0] ??
    createDefaultStarterProject();

  return {
    projects: store.projects,
    activeProject,
    activeProjectId: activeProject.id,
    selectProject,
    createProject,
    duplicateProject,
    deleteProject,
    updateProject,
    importProjectJson,
    resetActiveProject,
  };
}
