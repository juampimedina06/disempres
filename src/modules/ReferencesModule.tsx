import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  BookmarkPlus,
  Compass,
  ExternalLink,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  EmptyPlaceholder,
  FieldLabel,
  SectionCard,
  StudioInput,
  StudioSelect,
  StudioTextarea,
} from "../components/ui/StudioPrimitives.tsx";
import {
  CURATED_REFERENCES,
  REFERENCE_CATEGORIES,
  type CuratedReference,
  type ReferenceCategory,
} from "../data/curatedReferences.ts";
import { createEntityId } from "../data/templates.ts";
import type {
  DesignProject,
  ModuleId,
  SavedReference,
} from "../types/design.ts";

export interface ReferencesModuleProps {
  project: DesignProject;
  onUpdate: (updater: (project: DesignProject) => DesignProject) => void;
}

const MODULE_OPTIONS: readonly { id: ModuleId; label: string }[] = [
  { id: "brief", label: "Brief y Alcance" },
  { id: "brand", label: "Identidad y Arte" },
  { id: "ux", label: "Patrones UX" },
  { id: "flows", label: "Flujos y Pantallas" },
  { id: "references", label: "Referencias" },
  { id: "bible", label: "Design Bible" },
];

const MODULE_LABELS: Record<ModuleId, string> = {
  brief: "Brief y Alcance",
  brand: "Identidad y Arte",
  ux: "Patrones UX",
  flows: "Flujos y Pantallas",
  references: "Referencias",
  bible: "Design Bible",
};

function normalizeUrlForCompare(rawUrl: string): string {
  return rawUrl
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\/(www\.)?/, "")
    .replace(/\/+$/, "");
}

function toSafeExternalUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function ReferencesModule({ project, onUpdate }: ReferencesModuleProps) {
  // Add saved reference form state
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState<string>(
    REFERENCE_CATEGORIES[0] ?? "Dirección de Arte",
  );
  const [sectionTag, setSectionTag] = useState<ModuleId>("brand");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  // Filter state for saved references
  const [sectionFilter, setSectionFilter] = useState<ModuleId | "all">("all");

  // Search & category filter state for curated directory
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    ReferenceCategory | "all"
  >("all");

  const savedNormalizedUrls = useMemo(() => {
    const set = new Set<string>();
    for (const ref of project.references) {
      set.add(normalizeUrlForCompare(ref.url));
    }
    return set;
  }, [project.references]);

  const filteredSavedReferences = useMemo(() => {
    if (sectionFilter === "all") {
      return project.references;
    }
    return project.references.filter((ref) => ref.sectionTag === sectionFilter);
  }, [project.references, sectionFilter]);

  const filteredCuratedReferences = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return CURATED_REFERENCES.filter((item) => {
      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        return false;
      }
      if (!query) {
        return true;
      }
      const haystack = [
        item.title,
        item.category,
        item.description,
        item.whatToStudy,
        ...item.tags,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [searchQuery, selectedCategory]);

  const handleAddReference = () => {
    const trimmedTitle = title.trim();
    const safeUrl = toSafeExternalUrl(url);

    if (!trimmedTitle) {
      setFormError("Ingresa un título para identificar la referencia.");
      return;
    }
    if (!safeUrl) {
      setFormError("Ingresa una URL válida (por ejemplo, https://mobbin.com).");
      return;
    }

    const newReference: SavedReference = {
      id: createEntityId("ref"),
      title: trimmedTitle,
      url: safeUrl,
      category: category.trim() || "General",
      sectionTag,
      notes: notes.trim(),
    };

    onUpdate((prev) => ({
      ...prev,
      references: [newReference, ...prev.references],
    }));

    setTitle("");
    setUrl("");
    setNotes("");
    setFormError(null);
  };

  const handleDeleteReference = (refId: string) => {
    onUpdate((prev) => ({
      ...prev,
      references: prev.references.filter((ref) => ref.id !== refId),
    }));
  };

  const handleSaveCuratedReference = (item: CuratedReference) => {
    const normalized = normalizeUrlForCompare(item.url);
    if (savedNormalizedUrls.has(normalized)) {
      return;
    }

    const copiedReference: SavedReference = {
      id: createEntityId("ref"),
      title: item.title,
      url: item.url,
      category: item.category,
      sectionTag: item.recommendedModule,
      notes: item.whatToStudy,
    };

    onUpdate((prev) => ({
      ...prev,
      references: [copiedReference, ...prev.references],
    }));
  };

  return (
    <div className="space-y-2">
      {/* Area 1: Saved References */}
      <SectionCard
        title="Tus Referencias Guardadas"
        description="Centraliza enlaces de inspiración, benchmarks y referencias visuales vinculados a cada sección de tu sistema de diseño."
        badge={
          <span className="inline-flex items-center gap-1 rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] tabular-nums text-zinc-300">
            <Bookmark className="h-3 w-3 text-zinc-400" aria-hidden="true" />
            {project.references.length}
          </span>
        }
      >
        {/* Add Reference Form (De-carded open canvas) */}
        <div className="mb-6 border-b border-white/[0.08] pb-6">
          <h3 className="mb-3.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
            Agregar referencia al proyecto
          </h3>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <FieldLabel htmlFor="ref-title" label="Título" required />
              <StudioInput
                id="ref-title"
                type="text"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Ej. Flujo de checkout en Apple Store"
              />
            </div>

            <div>
              <FieldLabel htmlFor="ref-url" label="URL" required />
              <StudioInput
                id="ref-url"
                type="url"
                value={url}
                onChange={(event) => {
                  setUrl(event.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="https://..."
              />
            </div>

            <div>
              <FieldLabel htmlFor="ref-category" label="Categoría" />
              <StudioInput
                id="ref-category"
                type="text"
                list="reference-category-suggestions"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                placeholder="Ej. Dirección de Arte"
              />
              <datalist id="reference-category-suggestions">
                {REFERENCE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>

            <div>
              <FieldLabel
                htmlFor="ref-section-tag"
                label="Sección vinculada"
              />
              <StudioSelect
                id="ref-section-tag"
                value={sectionTag}
                onChange={(event) =>
                  setSectionTag(event.target.value as ModuleId)
                }
              >
                {MODULE_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </StudioSelect>
            </div>

            <div className="md:col-span-2 lg:col-span-3">
              <FieldLabel
                htmlFor="ref-notes"
                label="Notas y qué aplicar"
                hint="Documenta qué detalle concreto rescatar (jerarquía, contraste, microcopy, transiciones)."
              />
              <StudioTextarea
                id="ref-notes"
                rows={2}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Ej. Observar cómo separan la tarifa estimada en cifras tabulares y el botón de confirmación fijo..."
              />
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={handleAddReference}
                className="liquid-glass-btn-primary inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap px-4 py-2.5 text-xs font-semibold"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Guardar referencia
              </button>
            </div>
          </div>

          {formError ? (
            <p
              role="alert"
              className="mt-3 flex items-center gap-1.5 text-xs text-rose-300"
            >
              <AlertCircle
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{formError}</span>
            </p>
          ) : null}
        </div>

        {/* Section Filter Tabs */}
        <div
          className="mb-5 flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Filtrar referencias guardadas por sección"
        >
          <button
            type="button"
            role="tab"
            aria-selected={sectionFilter === "all"}
            onClick={() => setSectionFilter("all")}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-colors ${
              sectionFilter === "all"
                ? "border-white/35 bg-white/[0.10] text-white"
                : "border-white/[0.10] bg-white/[0.03] text-zinc-400 hover:border-white/[0.20] hover:text-zinc-200"
            }`}
          >
            <span>Todas</span>
            <span className="rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-zinc-300">
              {project.references.length}
            </span>
          </button>

          {MODULE_OPTIONS.map((option) => {
            const count = project.references.filter(
              (ref) => ref.sectionTag === option.id,
            ).length;
            const isSelected = sectionFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSectionFilter(option.id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? "border-white/35 bg-white/[0.10] text-white"
                    : "border-white/[0.10] bg-white/[0.03] text-zinc-400 hover:border-white/[0.20] hover:text-zinc-200"
                }`}
              >
                <span>{option.label}</span>
                <span className="rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-zinc-300">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Saved References List (Clean Hairline Rows) */}
        {filteredSavedReferences.length === 0 ? (
          <EmptyPlaceholder
            icon={<Bookmark className="h-5 w-5" aria-hidden="true" />}
            title={
              project.references.length === 0
                ? "Aún no tienes referencias guardadas"
                : "Sin referencias para esta sección"
            }
            description={
              project.references.length === 0
                ? "Agrega un enlace manualmente arriba o guarda cualquiera de las recomendaciones del directorio curado inferior."
                : "Cambia el filtro de sección o agrega una nueva referencia vinculada a este módulo."
            }
          />
        ) : (
          <div className="divide-y divide-white/[0.08] border-t border-white/[0.08]">
            {filteredSavedReferences.map((ref) => {
              const safeHref = toSafeExternalUrl(ref.url);
              return (
                <article
                  key={ref.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-start"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-zinc-100">
                        {ref.title}
                      </h3>
                      <span className="inline-flex items-center rounded-[3px] border border-white/[0.16] bg-white/[0.06] px-2 py-0.5 text-[10px] font-medium text-zinc-200">
                        {MODULE_LABELS[ref.sectionTag]}
                      </span>
                      <span className="inline-flex items-center rounded-[3px] border border-white/[0.10] bg-white/[0.03] px-2 py-0.5 text-[10px] text-zinc-400">
                        {ref.category}
                      </span>
                    </div>

                    {ref.notes ? (
                      <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                        {ref.notes}
                      </p>
                    ) : null}

                    <p className="mt-1.5 truncate font-mono text-[11px] text-zinc-500">
                      {normalizeUrlForCompare(ref.url)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {safeHref ? (
                      <a
                        href={safeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="liquid-glass-btn inline-flex items-center gap-1 whitespace-nowrap px-2.5 py-1.5 text-xs font-medium"
                      >
                        Abrir
                        <ExternalLink
                          className="h-3 w-3"
                          aria-hidden="true"
                        />
                      </a>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => handleDeleteReference(ref.id)}
                      aria-label={`Eliminar referencia ${ref.title}`}
                      title="Eliminar referencia"
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] border border-transparent text-zinc-400 transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* Area 2: Curated Inspiration Directory */}
      <SectionCard
        title="Directorio Curado de Inspiración"
        description="Selección editorial de plataformas de referencia y productos líderes por rubro. Explora o guarda cualquiera en tu proyecto con un clic."
        badge={
          <span className="inline-flex items-center gap-1 rounded-[3px] border border-white/[0.10] bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] tabular-nums text-zinc-300">
            <Compass className="h-3 w-3 text-zinc-400" aria-hidden="true" />
            {filteredCuratedReferences.length}/{CURATED_REFERENCES.length}
          </span>
        }
      >
        {/* Floating Liquid Glass Search & Category Filter Bar */}
        <div className="liquid-glass-subtle mb-6 space-y-3 rounded-[6px] p-3.5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
              aria-hidden="true"
            />
            <StudioInput
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Buscar por nombre, rubro, etiqueta o criterio (ej. Mobbin, Uber, Blacklane, tabular, dark UI)..."
              aria-label="Buscar en el directorio curado"
              className="pl-10"
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Filtrar directorio curado por categoría"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
              className={`whitespace-nowrap rounded-[4px] border px-2.5 py-1 text-xs font-medium transition-colors ${
                selectedCategory === "all"
                  ? "border-white/35 bg-white/[0.10] text-white"
                  : "border-white/[0.10] bg-white/[0.03] text-zinc-400 hover:border-white/[0.20] hover:text-zinc-200"
              }`}
            >
              Todas las categorías
            </button>

            {REFERENCE_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(cat)}
                  className={`whitespace-nowrap rounded-[4px] border px-2.5 py-1 text-xs font-medium transition-colors ${
                    isSelected
                      ? "border-white/35 bg-white/[0.10] text-white"
                      : "border-white/[0.10] bg-white/[0.03] text-zinc-400 hover:border-white/[0.20] hover:text-zinc-200"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Curated Entries (De-carded Editorial Grid) */}
        {filteredCuratedReferences.length === 0 ? (
          <EmptyPlaceholder
            icon={<Search className="h-5 w-5" aria-hidden="true" />}
            title="Sin resultados en el directorio"
            description="No encontramos referencias curadas que coincidan con tu búsqueda o categoría actual. Prueba con otro término o limpia los filtros."
            action={
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                }}
                className="liquid-glass-btn px-4 py-2 text-xs font-medium"
              >
                Limpiar filtros
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-x-8 md:grid-cols-2 xl:grid-cols-3">
            {filteredCuratedReferences.map((item) => {
              const isSaved = savedNormalizedUrls.has(
                normalizeUrlForCompare(item.url),
              );

              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between border-b border-white/[0.08] py-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-zinc-100">
                        {item.title}
                      </h3>
                      <span className="shrink-0 rounded-[3px] border border-white/[0.14] bg-white/[0.06] px-2 py-0.5 text-[10px] font-medium text-zinc-200">
                        {MODULE_LABELS[item.recommendedModule]}
                      </span>
                    </div>

                    <p className="mt-1 text-[11px] font-medium text-zinc-500">
                      {item.category}
                    </p>

                    <p className="mt-2.5 text-xs leading-relaxed text-zinc-300">
                      {item.description}
                    </p>

                    <div className="mt-3 border-l-2 border-white/[0.18] py-0.5 pl-3">
                      <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-300">
                        <Sparkles className="h-3 w-3 text-amber-300/80" aria-hidden="true" />
                        <span>Qué estudiar</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        {item.whatToStudy}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-[3px] border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 pt-3">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="liquid-glass-btn inline-flex items-center gap-1 whitespace-nowrap px-2.5 py-1.5 text-xs font-medium"
                    >
                      Visitar
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={() => handleSaveCuratedReference(item)}
                      disabled={isSaved}
                      className={
                        isSaved
                          ? "inline-flex cursor-default items-center gap-1.5 whitespace-nowrap rounded-[4px] border border-emerald-400/35 bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-300"
                          : "liquid-glass-btn-primary inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-medium"
                      }
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          Guardado
                        </>
                      ) : (
                        <>
                          <BookmarkPlus
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          Guardar en mi proyecto
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
