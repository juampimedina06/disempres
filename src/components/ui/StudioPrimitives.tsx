import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import type { ProjectScope } from "../../types/design.ts";

export interface SectionCardProps {
  id?: string;
  title: string;
  description?: string;
  badge?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function SectionCard({
  id,
  title,
  description,
  badge,
  action,
  children,
  className = "",
}: SectionCardProps) {
  return (
    <section
      id={id}
      className={`rounded-2xl border border-[#232a3a] bg-[#131720] p-5 sm:p-6 shadow-lg shadow-black/20 ${className}`}
    >
      <div className="mb-5 flex flex-col gap-3 border-b border-[#232a3a]/80 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-base font-semibold tracking-tight text-slate-100">
              {title}
            </h2>
            {badge}
          </div>
          {description ? (
            <p className="mt-1 text-sm leading-relaxed text-slate-400">
              {description}
            </p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}

export interface FieldLabelProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  required?: boolean;
  className?: string;
}

export function FieldLabel({
  label,
  htmlFor,
  hint,
  required = false,
  className = "",
}: FieldLabelProps) {
  return (
    <div className={`mb-1.5 flex flex-col gap-0.5 ${className}`}>
      <label
        htmlFor={htmlFor}
        className="text-xs font-medium tracking-wide text-slate-200"
      >
        {label}
        {required ? (
          <span className="ml-1 text-indigo-400" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {hint ? <p className="text-xs text-slate-400">{hint}</p> : null}
    </div>
  );
}

const BASE_CONTROL_CLASSES =
  "w-full rounded-xl border border-[#232a3a] bg-[#0b0d12] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 transition-colors hover:border-[#334155] focus:border-indigo-500/70 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-50";

export function StudioInput({
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`${BASE_CONTROL_CLASSES} ${className}`}
    />
  );
}

export function StudioTextarea({
  className = "",
  rows = 3,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={rows}
      {...props}
      className={`${BASE_CONTROL_CLASSES} resize-y leading-relaxed ${className}`}
    />
  );
}

export function StudioSelect({
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`${BASE_CONTROL_CLASSES} cursor-pointer ${className}`}
    >
      {children}
    </select>
  );
}

const SCOPE_META: Record<
  ProjectScope,
  { label: string; badgeClasses: string }
> = {
  brand: {
    label: "Marca",
    badgeClasses:
      "border-amber-500/30 bg-amber-500/10 text-amber-300",
  },
  web: {
    label: "Web",
    badgeClasses:
      "border-sky-500/30 bg-sky-500/10 text-sky-300",
  },
  app: {
    label: "App",
    badgeClasses:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  },
};

export interface ScopeBadgeProps {
  scope: ProjectScope;
  size?: "sm" | "md";
  className?: string;
}

export function ScopeBadge({
  scope,
  size = "sm",
  className = "",
}: ScopeBadgeProps) {
  const meta = SCOPE_META[scope];
  const sizeClasses =
    size === "md" ? "px-2.5 py-1 text-xs" : "px-2 py-0.5 text-[11px]";

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium tracking-wide ${meta.badgeClasses} ${sizeClasses} ${className}`}
    >
      {meta.label}
    </span>
  );
}

export interface ProgressBarProps {
  value: number;
  size?: "xs" | "sm";
  showLabel?: boolean;
  className?: string;
}

export function ProgressBar({
  value,
  size = "sm",
  showLabel = false,
  className = "",
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const heightClass = size === "xs" ? "h-1" : "h-1.5";
  const fillClass =
    clamped === 100
      ? "bg-emerald-400"
      : "bg-gradient-to-r from-indigo-500 to-sky-400";

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div
        className={`w-full overflow-hidden rounded-full bg-[#1c2230] ${heightClass}`}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${fillClass}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel ? (
        <span className="shrink-0 font-mono text-xs tabular-nums text-slate-300">
          {clamped}%
        </span>
      ) : null}
    </div>
  );
}

export interface EmptyPlaceholderProps {
  icon: ReactNode;
  title: string;
  description: string;
  badge?: string;
  action?: ReactNode;
}

export function EmptyPlaceholder({
  icon,
  title,
  description,
  badge,
  action,
}: EmptyPlaceholderProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#232a3a] bg-[#131720]/70 px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#232a3a] bg-[#1c2230] text-indigo-400">
        {icon}
      </div>
      {badge ? (
        <span className="mb-3 inline-flex items-center rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300">
          {badge}
        </span>
      ) : null}
      <h2 className="text-lg font-semibold tracking-tight text-slate-100">
        {title}
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
        {description}
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
