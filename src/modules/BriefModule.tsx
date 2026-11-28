import {
  AlertCircle,
  Check,
  Globe,
  Info,
  Plus,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { useState } from "react";
import { createEntityId } from "../data/templates.ts";
import type { ProjectUpdater } from "../store/useProjectStore.ts";
import type {
  AccessibilityTarget,
  DesignProject,
  ProjectBrief,
  ProjectScope,
  UserRole,
} from "../types/design.ts";
import {
  FieldLabel,
  ScopeBadge,
  SectionCard,
  StudioInput,
  StudioTextarea,
} from "../components/ui/StudioPrimitives.tsx";

export interface BriefModuleProps {
  project: DesignProject;
  onUpdateProject: (updater: ProjectUpdater) => void;
}

const SCOPE_CARDS: readonly {
  id: ProjectScope;
  title: string;
  unlocks: string;
  icon: typeof Sparkles;
}[] = [
  {
    id: "brand",
    title: "Marca",
    unlocks:
      "Activa personalidad, tono de voz, microcopy, reglas de logotipo, paleta semántica, tipografía e iconografía.",
    icon: Sparkles,
  },
  {
    id: "web",
    title: "Web",
    unlocks:
      "Activa especificaciones de escritorio: breakpoints, retícula de columnas, estados hover/foco y soporte de navegadores.",
    icon: Globe,
  },
  {
    id: "app",
    title: "App",
    unlocks:
      "Activa especificaciones móviles: guías iOS HIG / Material 3, áreas seguras, zona del pulgar, gestos nativos y objetivos táctiles.",
    icon: Smartphone,
  },
];

const ACCESSIBILITY_OPTIONS: readonly {
  value: AccessibilityTarget;
  title: string;
  ratio: string;
  description: string;
}[] = [
  {
    value: "AA",
    title: "WCAG AA (Estándar)",
    ratio: "4.5:1 normal · 3:1 grande",
    description:
      "Nivel recomendado para la mayoría de productos digitales comerciales, aplicaciones móviles y sitios web editoriales.",
  },
  {
    value: "AAA",
    title: "WCAG AAA (Reforzado)",
    ratio: "7:1 normal · 4.5:1 grande",
    description:
      "Contraste máximo pensado para lectura prolongada, entornos de baja visibilidad, banca, salud o servicios públicos.",
  },
];

export function BriefModule({ project, onUpdateProject }: BriefModuleProps) {
  const [scopeWarning, setScopeWarning] = useState<string | null>(null);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleDescription, setNewRoleDescription] = useState("");
  const [roleError, setRoleError] = useState<string | null>(null);

  const updateBrief = (patch: Partial<ProjectBrief>) => {
    onUpdateProject((prev) => ({
      ...prev,
      brief: {
        ...prev.brief,
        ...patch,
      },
    }));
  };

  const handleToggleScope = (scope: ProjectScope) => {
    setScopeWarning(null);
    const isActive = project.scopes.includes(scope);

    if (isActive && project.scopes.length === 1) {
      setScopeWarning(
        "El proyecto debe mantener al menos un alcance activo (Marca, Web o App).",
      );
      return;
    }

    const nextScopes: ProjectScope[] = isActive
      ? project.scopes.filter((item) => item !== scope)
      : [...project.scopes, scope];

    onUpdateProject({ scopes: nextScopes });
  };

  const handleUpdateRole = (
    roleId: string,
    patch: Partial<Pick<UserRole, "name" | "description">>,
  ) => {
    onUpdateProject((prev) => ({
      ...prev,
      brief: {
        ...prev.brief,
        roles: prev.brief.roles.map((role) =>
          role.id === roleId ? { ...role, ...patch } : role,
        ),
      },
    }));
  };

  const handleRemoveRole = (roleId: string) => {
    onUpdateProject((prev) => ({
      ...prev,
      brief: {
        ...prev.brief,
        roles: prev.brief.roles.filter((role) => role.id !== roleId),
      },
    }));
  };

  const handleAddRole = () => {
    const trimmedName = newRoleName.trim();
    if (!trimmedName) {
      setRoleError("Ingresa un nombre para el rol antes de agregarlo.");
      return;
    }

    const createdRole: UserRole = {
      id: createEntityId("role"),
      name: trimmedName,
      description: newRoleDescription.trim(),
    };

    onUpdateProject((prev) => ({
      ...prev,
      brief: {
        ...prev.brief,
        roles: [...prev.brief.roles, createdRole],
      },
    }));

    setNewRoleName("");
    setNewRoleDescription("");
    setRoleError(null);
  };

  return (
    <div className="space-y-6">
      {/* Section 1: Project Identity & Scope */}
      <SectionCard
        title="Identidad del Proyecto y Alcance"
        description="Define el nombre del sistema, su lema principal y qué dimensiones de diseño cubrirá este proyecto."
        badge={
          <div className="flex flex-wrap items-center gap-1.5">
            {project.scopes.map((scope) => (
              <ScopeBadge key={scope} scope={scope} size="sm" />
            ))}
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <FieldLabel
              htmlFor="brief-project-name"
              label="Nombre del proyecto"
              required
              hint="Aparecerá en la cabecera, selector de proyectos y Design Bible exportada."
            />
            <StudioInput
              id="brief-project-name"
              type="text"
              value={project.name}
              onChange={(event) =>
                onUpdateProject({ name: event.target.value })
              }
              placeholder="Ej. Aura Movilidad"
            />
          </div>

          <div>
            <FieldLabel
              htmlFor="brief-project-tagline"
              label="Lema o tagline"
              hint="Resumen en una línea que sintetiza el propósito del producto o marca."
            />
            <StudioInput
              id="brief-project-tagline"
              type="text"
              value={project.tagline}
              onChange={(event) =>
                onUpdateProject({ tagline: event.target.value })
              }
              placeholder="Ej. Movilidad privada de precisión con estándar de conserjería"
            />
          </div>
        </div>

        <div className="mt-6">
          <FieldLabel
            label="Alcance activo en el estudio"
            required
            hint="Activa o desactiva plataformas según lo que estés diseñando. Los módulos posteriores se adaptan automáticamente."
          />
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {SCOPE_CARDS.map((card) => {
              const Icon = card.icon;
              const isActive = project.scopes.includes(card.id);

              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handleToggleScope(card.id)}
                  aria-pressed={isActive}
                  className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                    isActive
                      ? "border-indigo-500/70 bg-[#1c2230] ring-1 ring-indigo-500/30"
                      : "border-[#232a3a] bg-[#0b0d12] opacity-80 hover:border-[#334155] hover:opacity-100"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                            isActive
                              ? "border-indigo-500/40 bg-indigo-500/15 text-indigo-300"
                              : "border-[#232a3a] bg-[#131720] text-slate-400"
                          }`}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <span className="text-sm font-semibold text-slate-100">
                          {card.title}
                        </span>
                      </div>

                      <div
                        className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                          isActive
                            ? "border-indigo-400 bg-indigo-500 text-white"
                            : "border-[#334155] bg-[#131720] text-transparent"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-slate-400">
                      {card.unlocks}
                    </p>
                  </div>

                  <div className="mt-3 border-t border-[#232a3a]/70 pt-2.5 text-[11px] font-medium">
                    {isActive ? (
                      <span className="text-indigo-300">Activo en el estudio</span>
                    ) : (
                      <span className="text-slate-500">Inactivo — clic para activar</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {scopeWarning ? (
            <div
              role="alert"
              className="mt-3 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200"
            >
              <AlertCircle
                className="h-4 w-4 shrink-0 text-amber-400"
                aria-hidden="true"
              />
              <span>{scopeWarning}</span>
            </div>
          ) : null}
        </div>
      </SectionCard>

      {/* Section 2: Vision & Strategy */}
      <SectionCard
        title="Visión y Estrategia"
        description="Documenta el fundamento estratégico que orienta las decisiones visuales, de contenido y de experiencia."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <FieldLabel
              htmlFor="brief-vision"
              label="Visión del producto"
              hint="¿Qué transformación o experiencia busca entregar este sistema a mediano plazo?"
            />
            <StudioTextarea
              id="brief-vision"
              rows={3}
              value={project.brief.vision}
              onChange={(event) => updateBrief({ vision: event.target.value })}
              placeholder="Describe la visión general del producto o marca..."
            />
          </div>

          <div>
            <FieldLabel
              htmlFor="brief-value-prop"
              label="Propuesta de valor"
              hint="¿Por qué las personas elegirán este producto frente a alternativas existentes?"
            />
            <StudioTextarea
              id="brief-value-prop"
              rows={3}
              value={project.brief.valueProposition}
              onChange={(event) =>
                updateBrief({ valueProposition: event.target.value })
              }
              placeholder="Resume el beneficio central y tangible para el usuario..."
            />
          </div>

          <div>
            <FieldLabel
              htmlFor="brief-target-audience"
              label="Público objetivo"
              hint="Segmentos principales, contexto de uso y nivel de familiaridad digital."
            />
            <StudioTextarea
              id="brief-target-audience"
              rows={3}
              value={project.brief.targetAudience}
              onChange={(event) =>
                updateBrief({ targetAudience: event.target.value })
              }
              placeholder="Describe a los usuarios principales y su contexto de uso..."
            />
          </div>

          <div>
            <FieldLabel
              htmlFor="brief-differentiators"
              label="Diferenciadores clave"
              hint="Principios estéticos o funcionales que distinguen el sistema."
            />
            <StudioTextarea
              id="brief-differentiators"
              rows={3}
              value={project.brief.differentiators}
              onChange={(event) =>
                updateBrief({ differentiators: event.target.value })
              }
              placeholder="Ej. Lectura tabular de métricas, estética silenciosa de alto contraste..."
            />
          </div>

          <div>
            <FieldLabel
              htmlFor="brief-constraints"
              label="Restricciones y objetivos operativos"
              hint="Condiciones técnicas, de entorno (luz solar, nocturno, baja señal) o de negocio."
            />
            <StudioTextarea
              id="brief-constraints"
              rows={3}
              value={project.brief.constraints}
              onChange={(event) =>
                updateBrief({ constraints: event.target.value })
              }
              placeholder="Ej. Operación con una mano, legibilidad bajo luz solar directa..."
            />
          </div>
        </div>

        {/* Accessibility Target Selector */}
        <div className="mt-6 border-t border-[#232a3a]/80 pt-5">
          <FieldLabel
            label="Objetivo de Accesibilidad (WCAG 2.1)"
            hint="Este estándar se usa para evaluar en vivo los pares de color en el módulo Identidad y Arte."
          />
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {ACCESSIBILITY_OPTIONS.map((option) => {
              const isSelected =
                project.brief.accessibilityTarget === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    updateBrief({ accessibilityTarget: option.value })
                  }
                  aria-pressed={isSelected}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-all ${
                    isSelected
                      ? "border-indigo-500/70 bg-indigo-500/10 ring-1 ring-indigo-500/30"
                      : "border-[#232a3a] bg-[#0b0d12] hover:border-[#334155]"
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                      isSelected
                        ? "border-indigo-400/50 bg-indigo-500/20 text-indigo-300"
                        : "border-[#232a3a] bg-[#131720] text-slate-400"
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-100">
                        {option.title}
                      </span>
                      <span className="rounded-full border border-[#232a3a] bg-[#131720] px-2 py-0.5 font-mono text-[11px] tabular-nums text-indigo-300">
                        {option.ratio}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                      {option.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </SectionCard>

      {/* Section 3: User Roles */}
      <SectionCard
        title="Roles de Usuario"
        description="Define los perfiles que interactúan con el producto y sus responsabilidades principales."
        badge={
          <span className="inline-flex items-center gap-1 rounded-full border border-[#232a3a] bg-[#1c2230] px-2.5 py-0.5 font-mono text-xs tabular-nums text-slate-300">
            <Users className="h-3 w-3 text-indigo-400" aria-hidden="true" />
            {project.brief.roles.length}
          </span>
        }
      >
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-3.5 py-3 text-xs leading-relaxed text-indigo-200">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400"
            aria-hidden="true"
          />
          <span>
            Los roles definidos aquí alimentan directamente el módulo{" "}
            <strong className="font-semibold text-indigo-100">
              Flujos y Pantallas
            </strong>{" "}
            para organizar recorridos, estados y pantallas clave por perfil (por
            ejemplo, Pasajero y Conductor en movilidad).
          </span>
        </div>

        {/* Existing Roles List */}
        {project.brief.roles.length === 0 ? (
          <div className="mb-5 rounded-xl border border-dashed border-[#232a3a] bg-[#0b0d12] px-4 py-6 text-center text-xs text-slate-400">
            Aún no hay roles definidos. Agrega al menos un perfil para estructurar
            los flujos del producto.
          </div>
        ) : (
          <div className="mb-5 space-y-3">
            {project.brief.roles.map((role, index) => (
              <div
                key={role.id}
                className="rounded-xl border border-[#232a3a] bg-[#0b0d12] p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                    Rol #{index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveRole(role.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-transparent px-2 py-1 text-xs text-slate-400 transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300"
                    aria-label={`Eliminar rol ${role.name || index + 1}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Eliminar
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  <div>
                    <FieldLabel
                      htmlFor={`role-name-${role.id}`}
                      label="Nombre del rol"
                    />
                    <StudioInput
                      id={`role-name-${role.id}`}
                      type="text"
                      value={role.name}
                      onChange={(event) =>
                        handleUpdateRole(role.id, { name: event.target.value })
                      }
                      placeholder="Ej. Pasajero, Conductor, Administrador"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <FieldLabel
                      htmlFor={`role-desc-${role.id}`}
                      label="Descripción y objetivo principal"
                    />
                    <StudioInput
                      id={`role-desc-${role.id}`}
                      type="text"
                      value={role.description}
                      onChange={(event) =>
                        handleUpdateRole(role.id, {
                          description: event.target.value,
                        })
                      }
                      placeholder="¿Qué busca lograr este perfil dentro del sistema?"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add New Role Box */}
        <div className="rounded-xl border border-[#232a3a] bg-[#10141d] p-4">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-300">
            Agregar nuevo rol
          </h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div>
              <FieldLabel htmlFor="new-role-name" label="Nombre" />
              <StudioInput
                id="new-role-name"
                type="text"
                value={newRoleName}
                onChange={(event) => {
                  setNewRoleName(event.target.value);
                  if (roleError) {
                    setRoleError(null);
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleAddRole();
                  }
                }}
                placeholder="Ej. Operador de soporte"
              />
            </div>
            <div className="md:col-span-2">
              <FieldLabel htmlFor="new-role-desc" label="Descripción" />
              <div className="flex flex-col gap-2 sm:flex-row">
                <StudioInput
                  id="new-role-desc"
                  type="text"
                  value={newRoleDescription}
                  onChange={(event) => setNewRoleDescription(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleAddRole();
                    }
                  }}
                  placeholder="Responsabilidades y tareas clave de este rol"
                />
                <button
                  type="button"
                  onClick={handleAddRole}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/50"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Agregar rol
                </button>
              </div>
            </div>
          </div>

          {roleError ? (
            <p
              role="alert"
              className="mt-2.5 flex items-center gap-1.5 text-xs text-rose-300"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{roleError}</span>
            </p>
          ) : null}
        </div>
      </SectionCard>
    </div>
  );
}
