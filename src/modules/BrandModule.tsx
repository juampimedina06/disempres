import {
  Image as ImageIcon,
  Info,
  Layers,
  Palette,
  PenTool,
  Sliders,
  Type,
} from "lucide-react";
import { useState } from "react";
import { AiAssistBar } from "../components/ui/AiAssistBar.tsx";
import {
  DesignConceptHelp,
  type DesignConceptId,
} from "../components/ui/DesignConceptHelp.tsx";
import type { BrandIdentity, DesignProject } from "../types/design.ts";
import {
  mergeColorsFromAi,
  parseColorsAiResponse,
  parseIconographyAiResponse,
  parseLogoAiResponse,
  parsePersonalityAiResponse,
  parseSurfacesAiResponse,
  parseTypographyAiResponse,
} from "../utils/aiPromptHelper.ts";
import { isValidHex } from "../utils/contrast.ts";
import { ColorWcagPanel } from "./brand/ColorWcagPanel.tsx";
import { IconographyPanel } from "./brand/IconographyPanel.tsx";
import { LogoIdentityPanel } from "./brand/LogoIdentityPanel.tsx";
import { PersonalityMicrocopyPanel } from "./brand/PersonalityMicrocopyPanel.tsx";
import { SurfacesPanel } from "./brand/SurfacesPanel.tsx";
import { TypographyPanel } from "./brand/TypographyPanel.tsx";

export interface BrandModuleProps {
  project: DesignProject;
  onUpdate: (updater: (project: DesignProject) => DesignProject) => void;
}

type BrandTabId =
  | "personality"
  | "logo"
  | "colors"
  | "typography"
  | "surfaces"
  | "iconography";

interface BrandTabMeta {
  id: BrandTabId;
  label: string;
  shortLabel: string;
  icon: typeof Sliders;
}

const BRAND_TABS: readonly BrandTabMeta[] = [
  {
    id: "personality",
    label: "Personalidad y Microcopy",
    shortLabel: "Personalidad",
    icon: Sliders,
  },
  {
    id: "logo",
    label: "Logotipo e Isotipo",
    shortLabel: "Logotipo",
    icon: ImageIcon,
  },
  {
    id: "colors",
    label: "Paleta de Color y WCAG",
    shortLabel: "Color y WCAG",
    icon: Palette,
  },
  {
    id: "typography",
    label: "Tipografía y Escala",
    shortLabel: "Tipografía",
    icon: Type,
  },
  {
    id: "surfaces",
    label: "Geometría y Superficies",
    shortLabel: "Superficies",
    icon: Layers,
  },
  {
    id: "iconography",
    label: "Iconografía y Estilo Visual",
    shortLabel: "Iconografía",
    icon: PenTool,
  },
];

function hasText(value: string | undefined): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

function getTabCompletionMap(brand: BrandIdentity): Record<BrandTabId, boolean> {
  const {
    personality,
    microcopy,
    logo,
    colors,
    typography,
    surfaces,
    iconography,
  } = brand;

  return {
    personality:
      hasText(personality.archetype) &&
      hasText(personality.voiceTone) &&
      hasText(microcopy.primaryCta) &&
      hasText(microcopy.errorGeneric),
    logo:
      (hasText(logo.primaryLabel) || hasText(logo.primaryDataUrl)) &&
      hasText(logo.clearSpaceRule) &&
      hasText(logo.monochromeRule),
    colors:
      isValidHex(colors.light.primary) &&
      isValidHex(colors.light.background) &&
      isValidHex(colors.light.textPrimary) &&
      isValidHex(colors.dark.primary) &&
      isValidHex(colors.dark.background) &&
      isValidHex(colors.dark.textPrimary),
    typography:
      hasText(typography.headingFont) &&
      hasText(typography.bodyFont) &&
      typography.baseSizePx > 0,
    surfaces: hasText(surfaces.notes),
    iconography: hasText(iconography.imageryGuidelines),
  };
}

export function BrandModule({ project, onUpdate }: BrandModuleProps) {
  const [activeTab, setActiveTab] = useState<BrandTabId>("personality");
  const { brand } = project;
  const tabStatus = getTabCompletionMap(brand);
  const hasBrandScope = project.scopes.includes("brand");

  const updateBrandSection = <K extends keyof BrandIdentity>(
    section: K,
    patch: Partial<BrandIdentity[K]>,
  ) => {
    onUpdate((prev) => ({
      ...prev,
      brand: {
        ...prev.brand,
        [section]: {
          ...prev.brand[section],
          ...patch,
        },
      },
    }));
  };

  return (
    <div className="space-y-6">
      {!hasBrandScope ? (
        <div className="flex items-start gap-2.5 rounded-[4px] border border-amber-400/30 bg-amber-400/[0.08] px-4 py-3 text-xs leading-relaxed text-amber-200">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
            aria-hidden="true"
          />
          <span>
            El alcance <strong className="font-semibold">Marca</strong> está
            desactivado en <em>Brief y Alcance</em>. Puedes seguir configurando
            libremente todos los tokens de arte y se conservarán en el proyecto.
          </span>
        </div>
      ) : null}

      {/* Floating Liquid Glass Studio Sub-Navigation */}
      <div className="liquid-glass rounded-[6px] p-1.5">
        <nav
          role="tablist"
          aria-label="Secciones de Identidad y Dirección de Arte"
          className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-6"
        >
          {BRAND_TABS.map((tab, index) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            const isComplete = tabStatus[tab.id];

            return (
              <button
                key={tab.id}
                id={`brand-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`brand-panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`group relative flex items-center gap-2 rounded-[6px] border px-2.5 py-2 text-left transition-colors ${
                  isSelected
                    ? "border-[#BFE3FF] bg-[#E5F4FF] text-[#005BB5]"
                    : "border-transparent bg-transparent text-[#555555] hover:bg-[#F5F5F5] hover:text-[#1E1E1E]"
                }`}
              >
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
                    isSelected
                      ? "border-[#BFE3FF] bg-white text-[#0D99FF]"
                      : "border-[#E5E5E5] bg-[#F5F5F5] text-[#757575] group-hover:text-[#1E1E1E]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-[10px] text-zinc-500">
                      0{index + 1}
                    </span>
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isComplete ? "bg-emerald-400" : "bg-zinc-600"
                      }`}
                      title={
                        isComplete
                          ? "Sección principal definida"
                          : "Campos pendientes"
                      }
                    />
                  </div>
                  <span className="block truncate text-xs font-medium">
                    {tab.shortLabel}
                  </span>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Active Sub-Tab Panel */}
      <div
        id={`brand-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`brand-tab-${activeTab}`}
      >
        {activeTab === "personality" ? (
          <>
            <AiAssistBar
              project={project}
              section="personality"
              sectionLabel="Personalidad y Microcopy"
              parseResponse={parsePersonalityAiResponse}
              onApply={(payload) => {
                onUpdate((prev) => ({
                  ...prev,
                  brand: {
                    ...prev.brand,
                    personality: payload.personality
                      ? { ...prev.brand.personality, ...payload.personality }
                      : prev.brand.personality,
                    microcopy: payload.microcopy
                      ? { ...prev.brand.microcopy, ...payload.microcopy }
                      : prev.brand.microcopy,
                  },
                }));
              }}
            />
            <PersonalityMicrocopyPanel
              projectName={project.name}
              brand={brand}
              onUpdatePersonality={(patch) =>
                updateBrandSection("personality", patch)
              }
              onUpdateMicrocopy={(patch) =>
                updateBrandSection("microcopy", patch)
              }
            />
          </>
        ) : null}

        {activeTab === "logo" ? (
          <>
            <div className="mb-3 flex justify-end">
              <DesignConceptHelp
                concept={"logo-clearspace" satisfies DesignConceptId}
                label="¿Qué es Logotipo, Isotipo y Área de respeto?"
              />
            </div>
            <AiAssistBar
              project={project}
              section="logo"
              sectionLabel="Logotipo e Isotipo"
              parseResponse={parseLogoAiResponse}
              onApply={(patch) => updateBrandSection("logo", patch)}
            />
            <LogoIdentityPanel
              projectName={project.name}
              brand={brand}
              onUpdateLogo={(patch) => updateBrandSection("logo", patch)}
            />
          </>
        ) : null}

        {activeTab === "colors" ? (
          <>
            <div className="mb-3 flex flex-wrap justify-end gap-2">
              <DesignConceptHelp
                concept={"color-tokens" satisfies DesignConceptId}
                label="¿Para qué sirve cada color?"
              />
              <DesignConceptHelp
                concept={"wcag" satisfies DesignConceptId}
                label="¿Qué es contraste WCAG?"
              />
            </div>
            <AiAssistBar
              project={project}
              section="colors"
              sectionLabel="Paleta de Color y WCAG"
              parseResponse={parseColorsAiResponse}
              onApply={(payload) => {
                onUpdate((prev) => ({
                  ...prev,
                  brand: {
                    ...prev.brand,
                    colors: mergeColorsFromAi(prev.brand.colors, payload),
                  },
                }));
              }}
            />
            <ColorWcagPanel
              projectName={project.name}
              accessibilityTarget={project.brief.accessibilityTarget}
              brand={brand}
              onUpdateColors={(patch) => updateBrandSection("colors", patch)}
            />
          </>
        ) : null}

        {activeTab === "typography" ? (
          <>
            <div className="mb-3 flex justify-end">
              <DesignConceptHelp
                concept={"type-scale" satisfies DesignConceptId}
                label="¿Qué es escala modular y tabular-nums?"
              />
            </div>
            <AiAssistBar
              project={project}
              section="typography"
              sectionLabel="Tipografía y Escala"
              parseResponse={parseTypographyAiResponse}
              onApply={(patch) => updateBrandSection("typography", patch)}
            />
            <TypographyPanel
              brand={brand}
              onUpdateTypography={(patch) =>
                updateBrandSection("typography", patch)
              }
            />
          </>
        ) : null}

        {activeTab === "surfaces" ? (
          <>
            <div className="mb-3 flex justify-end">
              <DesignConceptHelp
                concept={"surfaces-elevation" satisfies DesignConceptId}
                label="Ver ejemplos de radios, elevación y glass"
              />
            </div>
            <AiAssistBar
              project={project}
              section="surfaces"
              sectionLabel="Geometría y Superficies"
              parseResponse={parseSurfacesAiResponse}
              onApply={(patch) => updateBrandSection("surfaces", patch)}
            />
            <SurfacesPanel
              brand={brand}
              onUpdateSurfaces={(patch) => updateBrandSection("surfaces", patch)}
            />
          </>
        ) : null}

        {activeTab === "iconography" ? (
          <>
            <div className="mb-3 flex justify-end">
              <DesignConceptHelp
                concept={"icon-styles" satisfies DesignConceptId}
                label="Ver ejemplos de íconos vs. ilustraciones"
              />
            </div>
            <AiAssistBar
              project={project}
              section="iconography"
              sectionLabel="Iconografía y Estilo Visual"
              parseResponse={parseIconographyAiResponse}
              onApply={(patch) => updateBrandSection("iconography", patch)}
            />
            <IconographyPanel
              brand={brand}
              onUpdateIconography={(patch) =>
                updateBrandSection("iconography", patch)
              }
            />
          </>
        ) : null}
      </div>
    </div>
  );
}
