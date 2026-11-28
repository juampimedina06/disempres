import { Compass, Layers, Sparkles } from "lucide-react";

export function App() {
  return (
    <div className="min-h-screen bg-[#0b0d12] text-slate-100 flex flex-col">
      <header className="border-b border-[#232a3a] bg-[#131720]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#232a3a] bg-[#1c2230] text-indigo-400">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-slate-100">
                Design Studio
              </h1>
              <p className="text-xs text-slate-400">
                Sistema de Definición de Diseño
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#232a3a] bg-[#1c2230] px-3 py-1 text-xs font-medium text-slate-300">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
            Base editorial lista
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-6 py-16">
        <section className="w-full max-w-2xl rounded-2xl border border-[#232a3a] bg-[#131720] p-8 shadow-2xl shadow-black/40">
          <div className="mb-6 inline-flex items-center gap-2 rounded-lg border border-[#232a3a] bg-[#1c2230] px-3 py-1.5 text-xs font-medium text-indigo-300">
            <Layers className="h-4 w-4" aria-hidden="true" />
            Entorno local-first preparado
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
            Centraliza cada decisión de marca, producto web y aplicación
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Este espacio está preparado para construir el estudio interactivo de identidad visual,
            tokens accesibles, patrones UX, flujos por rol y especificación exportable.
          </p>
        </section>
      </main>
    </div>
  );
}
