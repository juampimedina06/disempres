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
import type {
  BrandIdentity,
  DesignProject,
} from "../types/design.ts";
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
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-200">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
            aria-hidden="true"
          />
          <span>
            El alcance <strong className="font-semibold">Marca</strong> está
            desactivado en <em>Brief y Alcance</em>. Puedes seguir configurando
            libremente todos los tokens de arte y se conservarán en el proyecto.
          </span>
        </div>
      ) : null}

      {/* Studio Sub-Navigation */}
      <div className="rounded-2xl border border-[#232a3a] bg-[#131720] p-2 shadow-lg shadow-black/20">
        <nav
          role="tablist"
          aria-label="Secciones de Identidad y Dirección de Arte"
          className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6"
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
                className={`group relative flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition-all ${
                  isSelected
                    ? "border-indigo-500/60 bg-indigo-500/15 text-slate-100 shadow-sm"
                    : "border-transparent bg-[#0b0d12]/50 text-slate-400 hover:border-[#232a3a] hover:bg-[#0b0d12] hover:text-slate-200"
                }`}
              >
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                    isSelected
                      ? "border-indigo-400/40 bg-indigo-500/20 text-indigo-300"
                      : "border-[#232a3a] bg-[#131720] text-slate-400 group-hover:text-slate-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-[10px] text-slate-500">
                      0{index + 1}
                    </span>
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isComplete ? "bg-emerald-400" : "bg-slate-600"
                      }`}
                      title={
                        isComplete
                          ? "Sección principal definida"
                          : "Campos pendientes"
                      }
                    />
                  </div>
                  <span className="block truncate text-xs font-semibold">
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
        ) : null}

        {activeTab === "logo" ? (
          <LogoIdentityPanel
            projectName={project.name}
            brand={brand}
            onUpdateLogo={(patch) => updateBrandSection("logo", patch)}
          />
        ) : null}

        {activeTab === "colors" ? (
          <ColorWcagPanel
            projectName={project.name}
            accessibilityTarget={project.brief.accessibilityTarget}
            brand={brand}
            onUpdateColors={(patch) => updateBrandSection("colors", patch)}
          />
        ) : null}

        {activeTab === "typography" ? (
          <TypographyPanel
            brand={brand}
            onUpdateTypography={(patch) =>
              updateBrandSection("typography", patch)
            }
          />
        ) : null}

        {activeTab === "surfaces" ? (
          <SurfacesPanel
            brand={brand}
            onUpdateSurfaces={(patch) => updateBrandSection("surfaces", patch)}
          />
        ) : null}

        {activeTab === "iconography" ? (
          <IconographyPanel
            brand={brand}
            onUpdateIconography={(patch) =>
              updateBrandSection("iconography", patch)
            }
          />
        ) : null}
      </div>
    </div>
  );
}
