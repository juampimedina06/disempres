import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDashed,
  Clock,
  GitBranch,
  Layers,
  Minimize2,
  Maximize2,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { AiAssistBar } from "../components/ui/AiAssistBar.tsx";
import {
  EmptyPlaceholder,
  FieldLabel,
  ProgressBar,
  SectionCard,
  StudioInput,
  StudioSelect,
  StudioTextarea,
} from "../components/ui/StudioPrimitives.tsx";
import { createEntityId } from "../data/templates.ts";
import { parseFlowScreensAiResponse } from "../utils/aiPromptHelper.ts";
import type {
  DesignProject,
  RoleFlow,
  ScreenSpec,
  ScreenStatus,
} from "../types/design.ts";

export interface FlowsModuleProps {
  project: DesignProject;
  onUpdate: (updater: (project: DesignProject) => DesignProject) => void;
}

const DEFAULT_STATE_PRESETS: readonly string[] = [
  "Carga",
  "Vacío",
  "Error",
  "Éxito",
  "Sin conexión",
  "Permisos",
];

const STATUS_META: Record<
  ScreenStatus,
  {
    label: string;
    next: ScreenStatus;
    badgeClasses: string;
    icon: typeof Clock;
  }
> = {
  pending: {
    label: "Pendiente",
    next: "defined",
    badgeClasses:
      "border-amber-400/35 bg-amber-400/10 text-amber-300 hover:bg-amber-400/20",
    icon: CircleDashed,
  },
  defined: {
    label: "Definida",
    next: "validated",
    badgeClasses:
      "border-sky-400/35 bg-sky-400/10 text-sky-300 hover:bg-sky-400/20",
    icon: Clock,
  },
  validated: {
    label: "Validada",
    next: "pending",
    badgeClasses:
      "border-emerald-400/35 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20",
    icon: CheckCircle2,
  },
};

interface ScreenRowProps {
  screen: ScreenSpec;
  index: number;
  total: number;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onChange: (patch: Partial<ScreenSpec>) => void;
  onMove: (direction: -1 | 1) => void;
  onDelete: () => void;
}

const STATUS_BORDER_ACCENT: Record<ScreenStatus, string> = {
  pending: "border-l-amber-400/70",
  defined: "border-l-sky-400/70",
  validated: "border-l-emerald-400/80",
};

function ScreenRow({
  screen,
  index,
  total,
  isCollapsed,
  onToggleCollapse,
  onChange,
  onMove,
  onDelete,
}: ScreenRowProps) {
  const [newElement, setNewElement] = useState("");
  const [newCustomState, setNewCustomState] = useState("");

  const statusMeta = STATUS_META[screen.status];
  const StatusIcon = statusMeta.icon;

  const customStates = screen.states.filter(
    (state) => !DEFAULT_STATE_PRESETS.includes(state),
  );

  const handleAddKeyElement = () => {
    const trimmed = newElement.trim();
    if (!trimmed) {
      return;
    }
    if (!screen.keyElements.includes(trimmed)) {
      onChange({ keyElements: [...screen.keyElements, trimmed] });
    }
    setNewElement("");
  };

  const handleRemoveKeyElement = (element: string) => {
    onChange({
      keyElements: screen.keyElements.filter((item) => item !== element),
    });
  };

  const handleToggleState = (stateLabel: string) => {
    const exists = screen.states.includes(stateLabel);
    const nextStates = exists
      ? screen.states.filter((item) => item !== stateLabel)
      : [...screen.states, stateLabel];
    onChange({ states: nextStates });
  };

  const handleAddCustomState = () => {
    const trimmed = newCustomState.trim();
    if (!trimmed) {
      return;
    }
    if (!screen.states.includes(trimmed)) {
      onChange({ states: [...screen.states, trimmed] });
    }
    setNewCustomState("");
  };

  return (
    <article
      className={`mb-3 rounded-[8px] border border-[#E5E5E5] border-l-[3px] bg-[#FAFAFA] px-4 py-3.5 transition-colors hover:border-[#D4D4D4] last:mb-0 ${STATUS_BORDER_ACCENT[screen.status]}`}
    >
      {/* Screen Header */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 ${
          isCollapsed ? "" : "mb-4 border-b border-white/[0.07] pb-3"
        }`}
      >
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-expanded={!isCollapsed}
            title={isCollapsed ? "Expandir pantalla" : "Minimizar pantalla"}
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] border border-white/[0.12] bg-white/[0.05] text-zinc-300 transition-colors hover:bg-white/[0.12] hover:text-white"
          >
            {isCollapsed ? (
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
          <span className="inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-[3px] border border-white/[0.12] bg-white/[0.05] px-1.5 font-mono text-[11px] font-semibold tabular-nums text-zinc-300">
            {String(index + 1).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={onToggleCollapse}
            className="min-w-0 truncate text-left text-xs font-semibold text-zinc-100 hover:text-white sm:text-sm"
          >
            {screen.name.trim() || `Pantalla ${index + 1} (sin nombre)`}
          </button>
          <button
            type="button"
            onClick={() => onChange({ status: statusMeta.next })}
            title="Haz clic para cambiar el estado de definición"
            aria-label={`Estado actual: ${statusMeta.label}. Cambiar a ${STATUS_META[statusMeta.next].label}`}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-[3px] border px-2 py-0.5 text-[11px] font-medium transition-colors ${statusMeta.badgeClasses}`}
          >
            <StatusIcon className="h-3 w-3" aria-hidden="true" />
            {statusMeta.label}
          </button>
          {isCollapsed ? (
            <span className="hidden font-mono text-[10px] text-zinc-500 sm:inline">
              · {screen.keyElements.length} elem. · {screen.states.length} est.
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Expandir pantalla" : "Minimizar pantalla"}
            title={isCollapsed ? "Expandir pantalla" : "Minimizar pantalla"}
            className="liquid-glass-btn inline-flex h-7 items-center gap-1 px-2 text-[11px]"
          >
            {isCollapsed ? "Expandir" : "Minimizar"}
          </button>
          <button
            type="button"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            aria-label="Subir pantalla"
            title="Subir pantalla"
            className="liquid-glass-btn inline-flex h-7 w-7 items-center justify-center"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            aria-label="Bajar pantalla"
            title="Bajar pantalla"
            className="liquid-glass-btn inline-flex h-7 w-7 items-center justify-center"
          >
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Eliminar pantalla ${screen.name || index + 1}`}
            title="Eliminar pantalla"
            className="inline-flex h-7 w-7 items-center justify-center rounded-[4px] border border-transparent text-zinc-400 transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {isCollapsed ? null : (
        <>

      {/* Name & Purpose */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <FieldLabel
            htmlFor={`screen-name-${screen.id}`}
            label="Nombre de la pantalla"
          />
          <StudioInput
            id={`screen-name-${screen.id}`}
            type="text"
            value={screen.name}
            onChange={(event) => onChange({ name: event.target.value })}
            placeholder="Ej. Confirmación de viaje"
          />
        </div>
        <div className="md:col-span-2">
          <FieldLabel
            htmlFor={`screen-purpose-${screen.id}`}
            label="Propósito y objetivo del usuario"
          />
          <StudioTextarea
            id={`screen-purpose-${screen.id}`}
            rows={2}
            value={screen.purpose}
            onChange={(event) => onChange({ purpose: event.target.value })}
            placeholder="Describe qué decisión toma el usuario o qué información clave consulta en esta vista..."
          />
        </div>
      </div>

      {/* Key Elements Tag Editor */}
      <div className="mt-4">
        <FieldLabel
          htmlFor={`screen-el-${screen.id}`}
          label="Elementos clave de interfaz"
          hint="Componentes, datos o acciones indispensables en esta pantalla."
        />
        {screen.keyElements.length > 0 ? (
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            {screen.keyElements.map((element) => (
              <span
                key={element}
                className="inline-flex items-center gap-1 rounded-[3px] border border-white/[0.12] bg-white/[0.04] px-2 py-0.5 text-xs text-zinc-200"
              >
                <span>{element}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveKeyElement(element)}
                  aria-label={`Quitar elemento ${element}`}
                  className="rounded-[2px] p-0.5 text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-rose-300"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        ) : null}
        <div className="flex gap-2">
          <StudioInput
            id={`screen-el-${screen.id}`}
            type="text"
            value={newElement}
            onChange={(event) => setNewElement(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                handleAddKeyElement();
              }
            }}
            placeholder="Agregar elemento (ej. Mapa interactivo, CTA primario, Tarifa estimada)..."
            className="py-1.5 text-xs"
          />
          <button
            type="button"
            onClick={handleAddKeyElement}
            className="liquid-glass-btn inline-flex shrink-0 items-center gap-1 whitespace-nowrap px-3 py-1.5 text-xs font-medium"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Añadir
          </button>
        </div>
      </div>

      {/* States Chips */}
      <div className="mt-4 pt-2">
        <FieldLabel
          htmlFor={`screen-state-${screen.id}`}
          label="Estados contemplados"
          hint="Activa los estados estándar o agrega estados específicos de esta pantalla."
        />
        <div className="flex flex-wrap items-center gap-1.5">
          {DEFAULT_STATE_PRESETS.map((stateLabel) => {
            const isActive = screen.states.includes(stateLabel);
            return (
              <button
                key={stateLabel}
                type="button"
                onClick={() => handleToggleState(stateLabel)}
                aria-pressed={isActive}
                className={`rounded-[3px] border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? "border-white/35 bg-white/[0.10] text-white"
                    : "border-white/[0.10] bg-white/[0.03] text-zinc-400 hover:border-white/[0.20] hover:text-zinc-200"
                }`}
              >
                {stateLabel}
              </button>
            );
          })}

          {customStates.map((stateLabel) => (
            <span
              key={stateLabel}
              className="inline-flex items-center gap-1 rounded-[3px] border border-emerald-400/35 bg-emerald-400/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200"
            >
              <span>{stateLabel}</span>
              <button
                type="button"
                onClick={() => handleToggleState(stateLabel)}
                aria-label={`Quitar estado ${stateLabel}`}
                className="rounded-[2px] text-emerald-300/80 hover:text-rose-300"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>

        <div className="mt-2.5 flex max-w-sm gap-2">
          <StudioInput
            id={`screen-state-${screen.id}`}
            type="text"
            value={newCustomState}
            onChange={(event) => setNewCustomState(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                handleAddCustomState();
              }
            }}
            placeholder="Otro estado (ej. Buscando, En curso)..."
            className="py-1.5 text-xs"
          />
          <button
            type="button"
            onClick={handleAddCustomState}
            className="liquid-glass-btn inline-flex shrink-0 items-center gap-1 whitespace-nowrap px-2.5 py-1.5 text-xs font-medium"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Estado
          </button>
        </div>
      </div>
        </>
      )}
    </article>
  );
}

export function FlowsModule({ project, onUpdate }: FlowsModuleProps) {
  const [selectedRoleId, setSelectedRoleId] = useState<string>("all");
  const [collapsedScreenIds, setCollapsedScreenIds] = useState<
    Record<string, boolean>
  >({});
  const [newFlowRoleId, setNewFlowRoleId] = useState<string>(
    project.brief.roles[0]?.id ?? "custom",
  );
  const [customRoleName, setCustomRoleName] = useState("");
  const [newFlowCategory, setNewFlowCategory] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  // Build role tabs from project.brief.roles + any orphaned roleIds still used in flows
  const roleTabs = useMemo(() => {
    const map = new Map<string, { id: string; name: string }>();
    for (const role of project.brief.roles) {
      map.set(role.id, {
        id: role.id,
        name: role.name.trim() || "Rol sin nombre",
      });
    }
    for (const flow of project.flows) {
      if (!map.has(flow.roleId)) {
        map.set(flow.roleId, {
          id: flow.roleId,
          name: flow.roleName.trim() || "Rol general",
        });
      }
    }
    return Array.from(map.values());
  }, [project.brief.roles, project.flows]);

  // Ensure active role tab remains valid if a role disappears
  const effectiveSelectedRoleId =
    selectedRoleId === "all" ||
    roleTabs.some((tab) => tab.id === selectedRoleId)
      ? selectedRoleId
      : "all";

  // Ensure selected role in "Add Flow" form stays valid
  const effectiveNewFlowRoleId =
    project.brief.roles.some((role) => role.id === newFlowRoleId)
      ? newFlowRoleId
      : (project.brief.roles[0]?.id ?? "custom");

  const visibleFlows = useMemo(() => {
    if (effectiveSelectedRoleId === "all") {
      return project.flows;
    }
    return project.flows.filter(
      (flow) => flow.roleId === effectiveSelectedRoleId,
    );
  }, [project.flows, effectiveSelectedRoleId]);

  // Summary metrics across the full project
  const metrics = useMemo(() => {
    let totalScreens = 0;
    let definedOrValidated = 0;
    let validated = 0;
    let pending = 0;

    for (const flow of project.flows) {
      for (const screen of flow.screens) {
        totalScreens += 1;
        if (screen.status === "validated") {
          validated += 1;
          definedOrValidated += 1;
        } else if (screen.status === "defined") {
          definedOrValidated += 1;
        } else {
          pending += 1;
        }
      }
    }

    const readinessPercent =
      totalScreens === 0
        ? 0
        : Math.round((definedOrValidated / totalScreens) * 100);

    return {
      totalFlows: project.flows.length,
      totalScreens,
      definedOrValidated,
      validated,
      pending,
      readinessPercent,
    };
  }, [project.flows]);

  const handleAddFlow = () => {
    const trimmedCategory = newFlowCategory.trim();
    if (!trimmedCategory) {
      setFormError(
        "Ingresa un nombre o categoría para el flujo (ej. Onboarding, Pagos).",
      );
      return;
    }

    const matchedRole = project.brief.roles.find(
      (role) => role.id === effectiveNewFlowRoleId,
    );

    const roleId = matchedRole ? matchedRole.id : createEntityId("role");
    const roleName = matchedRole
      ? matchedRole.name.trim() || "Rol principal"
      : customRoleName.trim() || "Usuario general";

    const newFlow: RoleFlow = {
      id: createEntityId("flow"),
      roleId,
      roleName,
      category: trimmedCategory,
      screens: [],
    };

    onUpdate((prev) => ({
      ...prev,
      flows: [...prev.flows, newFlow],
    }));

    setNewFlowCategory("");
    setCustomRoleName("");
    setFormError(null);
    if (
      effectiveSelectedRoleId !== "all" &&
      effectiveSelectedRoleId !== roleId
    ) {
      setSelectedRoleId(roleId);
    }
  };

  const handleUpdateFlowCategory = (flowId: string, category: string) => {
    onUpdate((prev) => ({
      ...prev,
      flows: prev.flows.map((flow) =>
        flow.id === flowId ? { ...flow, category } : flow,
      ),
    }));
  };

  const handleDeleteFlow = (flowId: string) => {
    onUpdate((prev) => ({
      ...prev,
      flows: prev.flows.filter((flow) => flow.id !== flowId),
    }));
  };

  const handleAddScreen = (flowId: string) => {
    const createdScreen: ScreenSpec = {
      id: createEntityId("scr"),
      name: "",
      purpose: "",
      keyElements: [],
      states: ["Carga", "Error"],
      status: "pending",
    };

    onUpdate((prev) => ({
      ...prev,
      flows: prev.flows.map((flow) =>
        flow.id === flowId
          ? { ...flow, screens: [...flow.screens, createdScreen] }
          : flow,
      ),
    }));
  };

  const handleUpdateScreen = (
    flowId: string,
    screenId: string,
    patch: Partial<ScreenSpec>,
  ) => {
    onUpdate((prev) => ({
      ...prev,
      flows: prev.flows.map((flow) =>
        flow.id === flowId
          ? {
              ...flow,
              screens: flow.screens.map((screen) =>
                screen.id === screenId ? { ...screen, ...patch } : screen,
              ),
            }
          : flow,
      ),
    }));
  };

  const handleMoveScreen = (
    flowId: string,
    screenIndex: number,
    direction: -1 | 1,
  ) => {
    onUpdate((prev) => ({
      ...prev,
      flows: prev.flows.map((flow) => {
        if (flow.id !== flowId) {
          return flow;
        }
        const targetIndex = screenIndex + direction;
        if (targetIndex < 0 || targetIndex >= flow.screens.length) {
          return flow;
        }
        const reordered = [...flow.screens];
        const [moved] = reordered.splice(screenIndex, 1);
        if (!moved) {
          return flow;
        }
        reordered.splice(targetIndex, 0, moved);
        return { ...flow, screens: reordered };
      }),
    }));
  };

  const handleDeleteScreen = (flowId: string, screenId: string) => {
    onUpdate((prev) => ({
      ...prev,
      flows: prev.flows.map((flow) =>
        flow.id === flowId
          ? {
              ...flow,
              screens: flow.screens.filter((screen) => screen.id !== screenId),
            }
          : flow,
      ),
    }));
  };

  return (
    <div className="space-y-4">
      {/* Floating Liquid Glass Summary Bar */}
      <div className="liquid-glass grid grid-cols-1 divide-y divide-white/[0.08] rounded-[6px] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Flujos totales</span>
            <GitBranch className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-zinc-100">
            {metrics.totalFlows}
          </p>
        </div>

        <div className="px-5 py-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Pantallas totales</span>
            <Layers className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-zinc-100">
            {metrics.totalScreens}
          </p>
        </div>

        <div className="px-5 py-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Definidas / Validadas</span>
            <CheckCircle2
              className="h-3.5 w-3.5 text-emerald-400"
              aria-hidden="true"
            />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <p className="font-mono text-2xl font-semibold tabular-nums text-emerald-300">
              {metrics.definedOrValidated}
            </p>
            <span className="font-mono text-xs tabular-nums text-zinc-400">
              ({metrics.validated} validadas)
            </span>
          </div>
        </div>

        <div className="px-5 py-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Avance de especificación</span>
            <span className="font-mono text-xs tabular-nums text-zinc-300">
              {metrics.pending} pendientes
            </span>
          </div>
          <div className="mt-3">
            <ProgressBar value={metrics.readinessPercent} showLabel />
          </div>
        </div>
      </div>

      {/* Role Filter Tabs & Add Flow Form */}
      <SectionCard
        title="Flujos y Pantallas por Rol"
        description="Organiza los recorridos clave de cada perfil de usuario, define sus pantallas paso a paso y controla su estado de madurez."
        badge={
          <span className="inline-flex items-center gap-1 rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] tabular-nums text-zinc-300">
            <Users className="h-3 w-3 text-zinc-400" aria-hidden="true" />
            {roleTabs.length} {roleTabs.length === 1 ? "rol" : "roles"}
          </span>
        }
      >
        {/* Role Filter Tabs */}
        <div
          className="mb-6 flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Filtrar flujos por rol"
        >
          <button
            type="button"
            role="tab"
            aria-selected={effectiveSelectedRoleId === "all"}
            onClick={() => setSelectedRoleId("all")}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-colors ${
              effectiveSelectedRoleId === "all"
                ? "border-white/35 bg-white/[0.10] text-white"
                : "border-white/[0.10] bg-white/[0.03] text-zinc-400 hover:border-white/[0.20] hover:text-zinc-200"
            }`}
          >
            <span>Todos los roles</span>
            <span className="rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-zinc-300">
              {project.flows.length}
            </span>
          </button>

          {roleTabs.map((role) => {
            const count = project.flows.filter(
              (flow) => flow.roleId === role.id,
            ).length;
            const isSelected = effectiveSelectedRoleId === role.id;
            return (
              <button
                key={role.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedRoleId(role.id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? "border-white/35 bg-white/[0.10] text-white"
                    : "border-white/[0.10] bg-white/[0.03] text-zinc-400 hover:border-white/[0.20] hover:text-zinc-200"
                }`}
              >
                <span>{role.name}</span>
                <span className="rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-zinc-300">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Add Flow Group Form (De-carded open canvas) */}
        <div className="border-t border-white/[0.08] pt-5">
          <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
            Crear nuevo grupo de flujo
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <FieldLabel htmlFor="new-flow-role" label="Rol asociado" />
              {project.brief.roles.length > 0 ? (
                <StudioSelect
                  id="new-flow-role"
                  value={effectiveNewFlowRoleId}
                  onChange={(event) => setNewFlowRoleId(event.target.value)}
                >
                  {project.brief.roles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name.trim() || "Rol sin nombre"}
                    </option>
                  ))}
                </StudioSelect>
              ) : (
                <StudioInput
                  id="new-flow-role"
                  type="text"
                  value={customRoleName}
                  onChange={(event) => setCustomRoleName(event.target.value)}
                  placeholder="Ej. Usuario principal"
                />
              )}
            </div>

            <div className="md:col-span-2">
              <FieldLabel
                htmlFor="new-flow-category"
                label="Categoría o nombre del flujo"
              />
              <div className="flex flex-col gap-2 sm:flex-row">
                <StudioInput
                  id="new-flow-category"
                  type="text"
                  value={newFlowCategory}
                  onChange={(event) => {
                    setNewFlowCategory(event.target.value);
                    if (formError) {
                      setFormError(null);
                    }
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleAddFlow();
                    }
                  }}
                  placeholder="Ej. Onboarding y verificación, Solicitud de servicio, Pagos..."
                />
                <button
                  type="button"
                  onClick={handleAddFlow}
                  className="liquid-glass-btn-primary inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap px-4 py-2.5 text-xs font-semibold"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Nuevo flujo
                </button>
              </div>
            </div>
          </div>

          {formError ? (
            <p
              role="alert"
              className="mt-2.5 flex items-center gap-1.5 text-xs text-rose-300"
            >
              <AlertCircle
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{formError}</span>
            </p>
          ) : null}
        </div>
      </SectionCard>

      {/* Flow Groups List */}
      {visibleFlows.length === 0 ? (
        <EmptyPlaceholder
          icon={<GitBranch className="h-5 w-5" aria-hidden="true" />}
          title="No hay flujos en esta vista"
          description="Crea un grupo de flujo arriba para empezar a mapear las pantallas, elementos clave y estados de este rol."
        />
      ) : (
        <div>
          {visibleFlows.map((flow) => {
            const matchedBriefRole = project.brief.roles.find(
              (role) => role.id === flow.roleId,
            );
            const displayRoleName =
              matchedBriefRole?.name.trim() || flow.roleName || "Rol general";

            const allScreensCollapsed =
              flow.screens.length > 0 &&
              flow.screens.every((screen) => Boolean(collapsedScreenIds[screen.id]));

            const handleToggleAllScreensInFlow = () => {
              setCollapsedScreenIds((prev) => {
                const next = { ...prev };
                for (const screen of flow.screens) {
                  next[screen.id] = !allScreensCollapsed;
                }
                return next;
              });
            };

            return (
              <SectionCard
                key={flow.id}
                collapsible
                title={flow.category || "Flujo sin título"}
                badge={
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-[3px] border border-white/[0.16] bg-white/[0.06] px-2 py-0.5 text-[11px] font-medium text-zinc-200">
                      {displayRoleName}
                    </span>
                    <span className="inline-flex items-center rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] tabular-nums text-zinc-400">
                      {flow.screens.length}{" "}
                      {flow.screens.length === 1 ? "pantalla" : "pantallas"}
                    </span>
                  </div>
                }
                action={
                  <div className="flex flex-wrap items-center gap-2">
                    {flow.screens.length > 0 ? (
                      <button
                        type="button"
                        onClick={handleToggleAllScreensInFlow}
                        className="liquid-glass-btn inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1.5 text-xs font-medium"
                      >
                        {allScreensCollapsed ? (
                          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {allScreensCollapsed
                          ? "Expandir pantallas"
                          : "Minimizar pantallas"}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => handleAddScreen(flow.id)}
                      className="liquid-glass-btn-primary inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-medium"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Agregar pantalla
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFlow(flow.id)}
                      aria-label={`Eliminar flujo ${flow.category}`}
                      className="inline-flex items-center gap-1 whitespace-nowrap rounded-[4px] border border-transparent px-2.5 py-1.5 text-xs text-zinc-400 transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Eliminar flujo
                    </button>
                  </div>
                }
              >
                <AiAssistBar
                  project={project}
                  section="flowScreens"
                  sectionLabel={`Pantallas · ${flow.category || "Flujo"}`}
                  flowContext={{
                    roleName: displayRoleName,
                    category: flow.category || "Flujo general",
                  }}
                  parseResponse={parseFlowScreensAiResponse}
                  onApply={({ screens }) => {
                    onUpdate((prev) => ({
                      ...prev,
                      flows: prev.flows.map((f) =>
                        f.id === flow.id
                          ? {
                              ...f,
                              screens: [
                                ...f.screens,
                                ...screens.map((s) => ({
                                  id: createEntityId("scr"),
                                  name: s.name,
                                  purpose: s.purpose,
                                  keyElements: s.keyElements,
                                  states: s.states,
                                  status: "defined" as const,
                                })),
                              ],
                            }
                          : f,
                      ),
                    }));
                  }}
                />

                {/* Editable Flow Category Input */}
                <div className="mb-5 max-w-md">
                  <FieldLabel
                    htmlFor={`flow-cat-${flow.id}`}
                    label="Nombre de la categoría del flujo"
                  />
                  <StudioInput
                    id={`flow-cat-${flow.id}`}
                    type="text"
                    value={flow.category}
                    onChange={(event) =>
                      handleUpdateFlowCategory(flow.id, event.target.value)
                    }
                    placeholder="Nombre del flujo..."
                    className="py-1.5 text-xs"
                  />
                </div>

                {/* Screens Stack (Differentiated collapsible cards) */}
                {flow.screens.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-[4px] border border-dashed border-white/[0.12] bg-white/[0.02] px-4 py-8 text-center">
                    <p className="text-xs text-zinc-400">
                      Este flujo aún no tiene pantallas definidas.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleAddScreen(flow.id)}
                      className="liquid-glass-btn-primary mt-3 inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2 text-xs font-medium"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Agregar primera pantalla
                    </button>
                  </div>
                ) : (
                  <div>
                    {flow.screens.map((screen, index) => (
                      <ScreenRow
                        key={screen.id}
                        screen={screen}
                        index={index}
                        total={flow.screens.length}
                        isCollapsed={Boolean(collapsedScreenIds[screen.id])}
                        onToggleCollapse={() =>
                          setCollapsedScreenIds((prev) => ({
                            ...prev,
                            [screen.id]: !prev[screen.id],
                          }))
                        }
                        onChange={(patch) =>
                          handleUpdateScreen(flow.id, screen.id, patch)
                        }
                        onMove={(direction) =>
                          handleMoveScreen(flow.id, index, direction)
                        }
                        onDelete={() => handleDeleteScreen(flow.id, screen.id)}
                      />
                    ))}
                  </div>
                )}
              </SectionCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
