import { HelpCircle, Sparkles, X } from "lucide-react";
import { useState, type ReactNode } from "react";

export type DesignConceptId =
  | "wcag"
  | "logo-clearspace"
  | "color-tokens"
  | "type-scale"
  | "surfaces-elevation"
  | "icon-styles"
  | "ux-overlays"
  | "mobile-thumb-zone";

interface ConceptMeta {
  title: string;
  summary: string;
  tip: string;
  renderVisual: () => ReactNode;
}

const CONCEPTS: Record<DesignConceptId, ConceptMeta> = {
  wcag: {
    title: "¿Qué es el contraste WCAG (AA vs AAA)?",
    summary:
      "Mide qué tan fácil se lee un texto sobre su fondo. Si el contraste es bajo, la gente con sol en la pantalla o vista cansada no puede leer.",
    tip: "AA (4.5:1) es el estándar recomendado para casi todo. AAA (7:1) es lectura ultra nítida para apps bancarias o texto largo.",
    renderVisual: () => (
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-[4px] border border-rose-500/30 bg-[#1c2333] p-2.5">
          <p className="text-xs font-semibold text-[#475569]">Texto difuso</p>
          <span className="mt-1 inline-block rounded bg-rose-500/20 px-1.5 py-0.5 font-mono text-[10px] text-rose-300">
            2.1:1 · Falla
          </span>
        </div>
        <div className="rounded-[4px] border border-sky-400/35 bg-[#1c2333] p-2.5">
          <p className="text-xs font-semibold text-[#94a3b8]">Texto claro</p>
          <span className="mt-1 inline-block rounded bg-sky-500/20 px-1.5 py-0.5 font-mono text-[10px] text-sky-200">
            5.2:1 · AA
          </span>
        </div>
        <div className="rounded-[4px] border border-emerald-400/35 bg-[#1c2333] p-2.5">
          <p className="text-xs font-semibold text-[#f8fafc]">Texto nítido</p>
          <span className="mt-1 inline-block rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] text-emerald-200">
            14.8:1 · AAA
          </span>
        </div>
      </div>
    ),
  },
  "logo-clearspace": {
    title: "Logotipo vs. Isotipo y Área de respeto",
    summary:
      "El Logotipo es la marca completa (símbolo + texto). El Isotipo es solo el ícono/símbolo para espacios chicos (favicon, ícono de app). El Área de respeto es el margen vacío obligatorio alrededor para que nada lo ahogue.",
    tip: "Regla simple: dejar al menos la altura de la letra 'x' del logo libre por los 4 lados.",
    renderVisual: () => (
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="flex flex-col items-center justify-center rounded-[4px] border border-white/[0.10] bg-[#090d14] p-3">
          <div className="relative border border-dashed border-sky-400/50 bg-sky-400/[0.05] px-5 py-3">
            <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-[#090d14] px-1 font-mono text-[9px] text-sky-300">
              margen libre
            </span>
            <div className="flex items-center gap-2 rounded bg-white/[0.08] px-2.5 py-1">
              <span className="h-4 w-4 rounded-sm bg-sky-400" />
              <span className="text-xs font-bold tracking-tight text-white">
                MI MARCA
              </span>
            </div>
          </div>
          <span className="mt-1.5 text-[10px] text-zinc-400">
            Logotipo completo + área de respeto
          </span>
        </div>
        <div className="flex flex-col items-center justify-center rounded-[4px] border border-white/[0.10] bg-[#090d14] p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-400/20 ring-1 ring-sky-400/50">
              <span className="h-5 w-5 rounded-sm bg-sky-400" />
            </div>
            <div className="flex h-6 w-6 items-center justify-center rounded bg-sky-400/20 ring-1 ring-sky-400/50">
              <span className="h-3 w-3 rounded-[2px] bg-sky-400" />
            </div>
          </div>
          <span className="mt-2 text-[10px] text-zinc-400">
            Isotipo solo (App icon · Favicon 24px)
          </span>
        </div>
      </div>
    ),
  },
  "color-tokens": {
    title: "¿Para qué sirve cada color de la paleta?",
    summary:
      "En diseño de interfaces no pintamos todo con el color de la marca. Separamos los colores por capas para que el usuario sepa dónde mirar y qué clickear.",
    tip: "Regla 60-30-10: 60% fondo neutro, 30% superficies/tarjetas y solo 10% color Primario para botones y acciones clave.",
    renderVisual: () => (
      <div className="rounded-[5px] border border-white/[0.10] bg-[#0b101b] p-3">
        <div className="mb-1.5 font-mono text-[9px] uppercase tracking-wider text-zinc-400">
          Fondo base (Background)
        </div>
        <div className="rounded-[5px] border border-white/[0.12] bg-[#141c2c] p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-300">
              Superficie / Tarjeta (Surface)
            </span>
            <span className="rounded bg-emerald-400/15 px-1.5 py-0.5 text-[9px] text-emerald-300">
              Semántico: Éxito
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-white/[0.12] bg-[#1d273b] p-2.5">
            <span className="text-[11px] text-zinc-200">
              Superficie elevada (modales / menús)
            </span>
            <span className="rounded bg-sky-400 px-2.5 py-1 text-[10px] font-semibold text-slate-950">
              Botón Primario
            </span>
          </div>
        </div>
      </div>
    ),
  },
  "type-scale": {
    title: "Escala modular, Interlineado y Números tabulares",
    summary:
      "La escala modular define cuánto más grande es un título respecto al texto normal. El interlineado es el aire entre renglones. Los números tabulares hacen que todos los dígitos tengan el mismo ancho para que precios y relojes no 'salten'.",
    tip: "Para apps y dashboards, 16px base + ratio 1.25 + interlineado 1.5 es un punto de partida súper sólido.",
    renderVisual: () => (
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="rounded-[4px] border border-white/[0.10] bg-[#090d14] p-2.5">
          <div className="text-base font-bold leading-tight text-white">
            H1 · Título principal
          </div>
          <div className="mt-1 text-xs font-semibold text-zinc-300">
            H2 · Subtítulo de sección
          </div>
          <div className="mt-1 text-[11px] leading-relaxed text-zinc-400">
            Cuerpo (16px) con interlineado cómodo para leer sin cansar la vista.
          </div>
        </div>
        <div className="rounded-[4px] border border-white/[0.10] bg-[#090d14] p-2.5 font-mono text-[11px]">
          <div className="mb-1 text-[10px] text-emerald-300">
            tabular-nums (alineado):
          </div>
          <div className="tabular-nums text-zinc-100">$11.110,00</div>
          <div className="tabular-nums text-zinc-100">$88.880,00</div>
          <div className="mt-1 text-[10px] text-zinc-500">
            Las columnas de precios nunca bailan.
          </div>
        </div>
      </div>
    ),
  },
  "surfaces-elevation": {
    title: "Radios de borde, Elevación y Glassmorphism",
    summary:
      "El radio de borde define la personalidad: 0–4px se siente técnico/serio; 10–16px moderno/amigable; 24px+ suave/lúdico. La elevación marca qué tarjeta está 'más arriba'.",
    tip: "Usá un mismo criterio en todo el producto: no mezcles botones cuadrados con tarjetas súper redondas.",
    renderVisual: () => (
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-[2px] border border-white/15 bg-white/[0.03] p-2 text-center">
          <div className="text-[11px] font-medium text-zinc-200">2px · Técnico</div>
          <div className="text-[9px] text-zinc-500">Flat / Borde</div>
        </div>
        <div className="rounded-[8px] border border-white/20 bg-white/[0.04] p-2 text-center">
          <div className="text-[11px] font-medium text-zinc-200">8px · SaaS</div>
          <div className="text-[9px] text-zinc-500">Borde sutil</div>
        </div>
        <div className="rounded-[14px] border border-white/15 bg-white/[0.06] p-2 text-center shadow-[0_8px_20px_rgba(0,0,0,0.5)]">
          <div className="text-[11px] font-medium text-zinc-200">14px · Suave</div>
          <div className="text-[9px] text-zinc-500">Sombra suave</div>
        </div>
        <div className="rounded-[18px] border border-sky-300/30 bg-sky-400/10 p-2 text-center backdrop-blur-md">
          <div className="text-[11px] font-medium text-sky-100">Glass / Blur</div>
          <div className="text-[9px] text-sky-300/80">Translúcido</div>
        </div>
      </div>
    ),
  },
  "icon-styles": {
    title: "Estilos de íconos y cuándo usar Ilustración vs. Ícono",
    summary:
      "Los íconos sirven para acciones y navegación rápida (botones, menús). Las ilustraciones sirven para explicar conceptos, pantallas vacías o portada (Hero).",
    tip: "Nunca metas una ilustración compleja en un botón chico: en tamaños chicos, menos detalle = mejor lectura.",
    renderVisual: () => (
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="flex flex-col items-center rounded-[4px] border border-white/[0.09] bg-[#090d14] p-2">
          <svg className="h-6 w-6 text-zinc-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
            <rect x="4" y="4" width="16" height="16" rx="3" />
            <path d="M9 12l2 2 4-4" />
          </svg>
          <span className="mt-1 text-[10px] text-zinc-300">Trazo fino (1.25px)</span>
        </div>
        <div className="flex flex-col items-center rounded-[4px] border border-white/[0.09] bg-[#090d14] p-2">
          <svg className="h-6 w-6 text-zinc-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="4" y="4" width="16" height="16" rx="3" />
            <path d="M9 12l2 2 4-4" />
          </svg>
          <span className="mt-1 text-[10px] text-zinc-300">Regular (2px)</span>
        </div>
        <div className="flex flex-col items-center rounded-[4px] border border-white/[0.09] bg-[#090d14] p-2">
          <svg className="h-6 w-6 text-sky-400" viewBox="0 0 24 24" fill="currentColor">
            <rect x="4" y="4" width="16" height="16" rx="3" />
            <path d="M9 12l2 2 4-4" stroke="#090d14" strokeWidth="2.2" fill="none" />
          </svg>
          <span className="mt-1 text-[10px] text-zinc-300">Sólido</span>
        </div>
        <div className="flex flex-col items-center rounded-[4px] border border-sky-400/30 bg-sky-400/[0.08] p-2">
          <svg className="h-6 w-6 text-sky-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor" fillOpacity="0.22" />
            <path d="M9 12l2 2 4-4" />
          </svg>
          <span className="mt-1 text-[10px] text-sky-200">Duotono</span>
        </div>
      </div>
    ),
  },
  "ux-overlays": {
    title: "Modal vs. Bottom Sheet y Skeleton vs. Spinner",
    summary:
      "Un Modal aparece al centro para decisiones críticas (ej. borrar cuenta). Un Bottom Sheet sube desde abajo en el celular para elegir opciones rápidas con el pulgar. Un Skeleton imita la forma del contenido mientras carga (se siente más rápido que un spinner).",
    tip: "Usá Skeleton para pantallas/listas completas y Spinner solo dentro de un botón mientras se envía un formulario.",
    renderVisual: () => (
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="rounded-[4px] border border-white/[0.10] bg-[#090d14] p-2.5">
          <div className="mb-1.5 text-[10px] font-medium text-zinc-300">
            Skeleton (carga estructural)
          </div>
          <div className="space-y-1.5">
            <div className="h-2.5 w-2/3 rounded bg-white/[0.12]" />
            <div className="h-2 w-full rounded bg-white/[0.06]" />
            <div className="h-2 w-4/5 rounded bg-white/[0.06]" />
          </div>
        </div>
        <div className="rounded-[4px] border border-white/[0.10] bg-[#090d14] p-2.5">
          <div className="mb-1.5 text-[10px] font-medium text-zinc-300">
            Bottom Sheet (móvil)
          </div>
          <div className="relative h-12 overflow-hidden rounded border border-white/[0.08] bg-white/[0.02]">
            <div className="absolute inset-x-1 bottom-0 rounded-t-md border-t border-sky-400/40 bg-sky-400/15 px-2 py-1.5">
              <div className="mx-auto mb-1 h-1 w-6 rounded-full bg-sky-300/60" />
              <div className="text-center text-[9px] text-sky-100">
                Acción rápida abajo
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  "mobile-thumb-zone": {
    title: "Zona del pulgar, Safe Areas y Área táctil (44–48px)",
    summary:
      "La mayoría usa el celular con una mano: los botones más usados van abajo (zona verde). Las 'Safe Areas' evitan que el contenido quede tapado por la cámara/notch o la barrita inferior. Un botón de menos de 44px es difícil de tocar sin errarle.",
    tip: "Acción principal abajo con altura mínima de 44–48px; acciones destructivas o secundarias arriba.",
    renderVisual: () => (
      <div className="flex items-center justify-center gap-4 rounded-[4px] border border-white/[0.10] bg-[#090d14] p-3">
        <div className="flex h-28 w-16 flex-col overflow-hidden rounded-[10px] border-2 border-white/25 bg-[#0f1623] p-1">
          <div className="mx-auto mb-1 h-1 w-6 rounded-full bg-white/30" />
          <div className="flex-1 rounded-[3px] bg-rose-400/20 text-center text-[8px] leading-6 text-rose-200">
            Difícil
          </div>
          <div className="my-0.5 flex-1 rounded-[3px] bg-amber-400/20 text-center text-[8px] leading-6 text-amber-200">
            Media
          </div>
          <div className="flex-1 rounded-[3px] bg-emerald-400/30 text-center text-[8px] font-semibold leading-6 text-emerald-100">
            Pulgar ✓
          </div>
        </div>
        <div className="max-w-xs space-y-1 text-[11px] text-zinc-300">
          <p>
            <strong className="text-emerald-300">Zona verde:</strong> CTA principal y
            navegación inferior.
          </p>
          <p>
            <strong className="text-amber-300">Zona media:</strong> contenido y scroll.
          </p>
          <p>
            <strong className="text-rose-300">Zona superior:</strong> título, volver o
            ajustes poco frecuentes.
          </p>
        </div>
      </div>
    ),
  },
};

export interface DesignConceptHelpProps {
  concept: DesignConceptId;
  label?: string;
  className?: string;
}

export function DesignConceptHelp({
  concept,
  label = "¿Qué es esto? Ver ejemplo",
  className = "",
}: DesignConceptHelpProps) {
  const [open, setOpen] = useState(false);
  const meta = CONCEPTS[concept];

  return (
    <div className={`inline-block max-w-full ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-[11px] font-medium transition-colors print:hidden ${
          open
            ? "border-[#0D99FF] bg-[#E5F4FF] text-[#005BB5]"
            : "border-[#DCDCDC] bg-white text-[#444444] hover:border-[#0D99FF]/60 hover:bg-[#F5FAFF] hover:text-[#005BB5]"
        }`}
      >
        <HelpCircle className="h-3.5 w-3.5 text-[#0D99FF]" aria-hidden="true" />
        {label}
      </button>

      {open ? (
        <div className="mt-2.5 w-full rounded-[8px] border border-[#BFE3FF] bg-white p-3.5 shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
          <div className="mb-2 flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1E1E1E]">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#0D99FF]" aria-hidden="true" />
              {meta.title}
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar ejemplo visual"
              className="rounded p-0.5 text-[#757575] hover:bg-[#F5F5F5] hover:text-[#1E1E1E]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <p className="mb-3 text-xs leading-relaxed text-[#4D4D4D]">
            {meta.summary}
          </p>
          <div className="preserve-colors mb-2.5 rounded-[6px] bg-[#1E1E1E] p-2.5">
            {meta.renderVisual()}
          </div>
          <p className="rounded-[6px] border border-[#E5F4FF] bg-[#F5FAFF] px-2.5 py-1.5 text-[11px] text-[#333333]">
            <strong className="text-[#007BE5]">Regla práctica:</strong> {meta.tip}
          </p>
        </div>
      ) : null}
    </div>
  );
}
