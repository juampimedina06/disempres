import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  CircleDashed,
  Clock,
  GitBranch,
  Layers,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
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
      "border-amber-500/35 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20",
    icon: CircleDashed,
  },
  defined: {
    label: "Definida",
    next: "validated",
    badgeClasses:
      "border-sky-500/35 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20",
    icon: Clock,
  },
  validated: {
    label: "Validada",
    next: "pending",
    badgeClasses:
      "border-emerald-500/35 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20",
    icon: CheckCircle2,
  },
};

interface ScreenCardProps {
  screen: ScreenSpec;
  index: number;
  total: number;
  onChange: (patch: Partial<ScreenSpec>) => void;
  onMove: (direction: -1 | 1) => void;
  onDelete: () => void;
}

function ScreenCard({
  screen,
  index,
  total,
  onChange,
  onMove,
  onDelete,
}: ScreenCardProps) {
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
    <article className="rounded-xl border border-[#232a3a] bg-[#0b0d12] p-4 transition-colors hover:border-[#2e384d]">
      {/* Screen Header */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#232a3a]/70 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-[#232a3a] bg-[#161b26] px-1.5 font-mono text-[11px] font-semibold tabular-nums text-slate-300">
            {String(index + 1).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={() => onChange({ status: statusMeta.next })}
            title="Haz clic para cambiar el estado de definición"
            aria-label={`Estado actual: ${statusMeta.label}. Cambiar a ${STATUS_META[statusMeta.next].label}`}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${statusMeta.badgeClasses}`}
          >
            <StatusIcon className="h-3 w-3" aria-hidden="true" />
            {statusMeta.label}
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            aria-label="Subir pantalla"
            title="Subir pantalla"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#232a3a] bg-[#131720] text-slate-300 transition-colors hover:border-[#334155] hover:text-slate-100 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            aria-label="Bajar pantalla"
            title="Bajar pantalla"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#232a3a] bg-[#131720] text-slate-300 transition-colors hover:border-[#334155] hover:text-slate-100 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Eliminar pantalla ${screen.name || index + 1}`}
            title="Eliminar pantalla"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-transparent text-slate-400 transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Name & Purpose */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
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
        <div className="flex flex-wrap items-center gap-1.5">
          {screen.keyElements.map((element) => (
            <span
              key={element}
              className="inline-flex items-center gap-1 rounded-lg border border-[#2b3448] bg-[#161b26] px-2.5 py-1 text-xs text-slate-200"
            >
              <span>{element}</span>
              <button
                type="button"
                onClick={() => handleRemoveKeyElement(element)}
                aria-label={`Quitar elemento ${element}`}
                className="rounded p-0.5 text-slate-400 transition-colors hover:bg-[#232a3a] hover:text-rose-300"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
        <div className="mt-2 flex gap-2">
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
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#232a3a] bg-[#161b26] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-indigo-500/50 hover:bg-indigo-500/15 hover:text-indigo-200"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Añadir
          </button>
        </div>
      </div>

      {/* States Chips */}
      <div className="mt-4 border-t border-[#232a3a]/60 pt-3.5">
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
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                  isActive
                    ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-200"
                    : "border-[#232a3a] bg-[#131720] text-slate-400 hover:border-[#334155] hover:text-slate-200"
                }`}
              >
                {stateLabel}
              </button>
            );
          })}

          {customStates.map((stateLabel) => (
            <span
              key={stateLabel}
              className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200"
            >
              <span>{stateLabel}</span>
              <button
                type="button"
                onClick={() => handleToggleState(stateLabel)}
                aria-label={`Quitar estado ${stateLabel}`}
                className="rounded-full text-emerald-300/80 hover:text-rose-300"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>

        <div className="mt-2 flex max-w-sm gap-2">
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
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#232a3a] bg-[#161b26] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-[#334155] hover:text-slate-100"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Estado
          </button>
        </div>
      </div>
    </article>
  );
}

export function FlowsModule({ project, onUpdate }: FlowsModuleProps) {
  const [selectedRoleId, setSelectedRoleId] = useState<string>("all");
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
    <div className="space-y-6">
      {/* Summary Bar */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#232a3a] bg-[#131720] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Flujos totales</span>
            <GitBranch className="h-4 w-4 text-indigo-400" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-100">
            {metrics.totalFlows}
          </p>
        </div>

        <div className="rounded-2xl border border-[#232a3a] bg-[#131720] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Pantallas totales</span>
            <Layers className="h-4 w-4 text-sky-400" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-100">
            {metrics.totalScreens}
          </p>
        </div>

        <div className="rounded-2xl border border-[#232a3a] bg-[#131720] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Definidas / Validadas</span>
            <CheckCircle2
              className="h-4 w-4 text-emerald-400"
              aria-hidden="true"
            />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <p className="font-mono text-2xl font-semibold tabular-nums text-emerald-300">
              {metrics.definedOrValidated}
            </p>
            <span className="font-mono text-xs tabular-nums text-slate-400">
              ({metrics.validated} validadas)
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-[#232a3a] bg-[#131720] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Avance de especificación</span>
            <span className="font-mono text-xs tabular-nums text-slate-300">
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
          <span className="inline-flex items-center gap-1 rounded-full border border-[#232a3a] bg-[#1c2230] px-2.5 py-0.5 font-mono text-xs tabular-nums text-slate-300">
            <Users className="h-3 w-3 text-indigo-400" aria-hidden="true" />
            {roleTabs.length} {roleTabs.length === 1 ? "rol" : "roles"}
          </span>
        }
      >
        {/* Role Filter Tabs */}
        <div
          className="mb-5 flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filtrar flujos por rol"
        >
          <button
            type="button"
            role="tab"
            aria-selected={effectiveSelectedRoleId === "all"}
            onClick={() => setSelectedRoleId("all")}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
              effectiveSelectedRoleId === "all"
                ? "border-indigo-500/60 bg-indigo-500/15 text-indigo-200"
                : "border-[#232a3a] bg-[#0b0d12] text-slate-400 hover:border-[#334155] hover:text-slate-200"
            }`}
          >
            <span>Todos los roles</span>
            <span className="rounded-full bg-[#1c2230] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-slate-300">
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
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? "border-indigo-500/60 bg-indigo-500/15 text-indigo-200"
                    : "border-[#232a3a] bg-[#0b0d12] text-slate-400 hover:border-[#334155] hover:text-slate-200"
                }`}
              >
                <span>{role.name}</span>
                <span className="rounded-full bg-[#1c2230] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-slate-300">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Add Flow Group Box */}
        <div className="rounded-xl border border-[#232a3a] bg-[#10141d] p-4">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-300">
            Crear nuevo grupo de flujo
          </h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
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
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/50"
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
        <div className="space-y-6">
          {visibleFlows.map((flow) => {
            const matchedBriefRole = project.brief.roles.find(
              (role) => role.id === flow.roleId,
            );
            const displayRoleName =
              matchedBriefRole?.name.trim() || flow.roleName || "Rol general";

            return (
              <SectionCard
                key={flow.id}
                title={flow.category || "Flujo sin título"}
                badge={
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full border border-indigo-500/35 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300">
                      {displayRoleName}
                    </span>
                    <span className="inline-flex items-center rounded-full border border-[#232a3a] bg-[#1c2230] px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-slate-300">
                      {flow.screens.length}{" "}
                      {flow.screens.length === 1 ? "pantalla" : "pantallas"}
                    </span>
                  </div>
                }
                action={
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleAddScreen(flow.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-indigo-200 ring-1 ring-indigo-500/40 transition-colors hover:bg-indigo-500/25"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Agregar pantalla
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFlow(flow.id)}
                      aria-label={`Eliminar flujo ${flow.category}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-transparent px-2.5 py-1.5 text-xs text-slate-400 transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Eliminar flujo
                    </button>
                  </div>
                }
              >
                {/* Editable Flow Category Input */}
                <div className="mb-4 max-w-md">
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

                {/* Screens Stack */}
                {flow.screens.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#232a3a] bg-[#0b0d12]/70 px-4 py-8 text-center">
                    <p className="text-xs text-slate-400">
                      Este flujo aún no tiene pantallas definidas.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleAddScreen(flow.id)}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-3.5 py-2 text-xs font-medium text-indigo-200 transition-colors hover:bg-indigo-500/20"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Agregar primera pantalla
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {flow.screens.map((screen, index) => (
                      <ScreenCard
                        key={screen.id}
                        screen={screen}
                        index={index}
                        total={flow.screens.length}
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
