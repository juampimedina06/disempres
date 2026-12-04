import { ChevronDown, ChevronRight } from "lucide-react";
import {
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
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
  collapsible?: boolean;
  defaultCollapsed?: boolean;
}

export function SectionCard({
  id,
  title,
  description,
  badge,
  action,
  children,
  className = "",
  collapsible = false,
  defaultCollapsed = false,
}: SectionCardProps) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);

  return (
    <section
      id={id}
      className={`print-avoid-break mb-5 rounded-[10px] border border-[#E5E5E5] bg-white px-5 py-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:px-6 sm:py-5 print:border-slate-200 print:bg-transparent print:shadow-none ${className}`}
    >
      <div
        className={`flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between ${
          isCollapsed ? "" : "mb-5 border-b border-[#EFEFEF] pb-3.5"
        }`}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {collapsible ? (
              <button
                type="button"
                onClick={() => setIsCollapsed((prev) => !prev)}
                aria-expanded={!isCollapsed}
                className="inline-flex h-6 w-6 items-center justify-center rounded-[5px] border border-[#E0E0E0] bg-[#F5F5F5] text-[#555555] transition-colors hover:bg-[#EBEBEB] hover:text-[#1E1E1E]"
                title={isCollapsed ? "Expandir sección" : "Minimizar sección"}
              >
                {isCollapsed ? (
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            ) : null}
            <h2 className="text-[14px] font-semibold tracking-tight text-[#1E1E1E]">
              {title}
            </h2>
            {badge}
          </div>
          {description && !isCollapsed ? (
            <p className="mt-1 text-xs leading-relaxed text-[#666666]">
              {description}
            </p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {isCollapsed ? null : children}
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
        className="text-xs font-medium tracking-wide text-zinc-200"
      >
        {label}
        {required ? (
          <span className="ml-1 text-zinc-400" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {hint ? <p className="text-xs leading-relaxed text-zinc-400">{hint}</p> : null}
    </div>
  );
}

const BASE_CONTROL_CLASSES =
  "w-full rounded-[6px] border border-[#E2E2E2] bg-[#F5F5F5] px-3 py-2 text-[13px] text-[#1E1E1E] placeholder:text-[#999999] transition-colors hover:border-[#CCCCCC] focus:border-[#0D99FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D99FF]/20 disabled:cursor-not-allowed disabled:opacity-45";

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
      className={`${BASE_CONTROL_CLASSES} cursor-pointer [&_option]:bg-[#0c0f15] [&_option]:text-zinc-100 ${className}`}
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
      "border-[#DFC6FF] bg-[#F5ECFF] text-[#7C3AED]",
  },
  web: {
    label: "Web",
    badgeClasses:
      "border-[#BFE3FF] bg-[#E5F4FF] text-[#007BE5]",
  },
  app: {
    label: "App",
    badgeClasses:
      "border-[#BCEAD0] bg-[#E6F9EE] text-[#0F8A47]",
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
    size === "md" ? "px-2 py-0.5 text-[11px]" : "px-1.5 py-0.5 text-[10px]";

  return (
    <span
      className={`inline-flex items-center rounded-[3px] border font-mono font-medium uppercase tracking-[0.08em] ${meta.badgeClasses} ${sizeClasses} ${className}`}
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
  const heightClass = size === "xs" ? "h-[3px]" : "h-[4px]";
  const fillClass = clamped === 100 ? "bg-[#14AE5C]" : "bg-[#0D99FF]";

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div
        className={`w-full overflow-hidden rounded-full bg-[#EBEBEB] ${heightClass}`}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-[1px] transition-all duration-300 ${fillClass}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel ? (
        <span className="shrink-0 font-mono text-xs tabular-nums text-zinc-300">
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
    <div className="liquid-glass-subtle flex flex-col items-center justify-center rounded-[6px] border border-dashed border-white/[0.12] px-6 py-16 text-center">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-[4px] border border-white/[0.12] bg-white/[0.04] text-zinc-200">
        {icon}
      </div>
      {badge ? (
        <span className="mb-3 inline-flex items-center rounded-[3px] border border-white/[0.12] bg-white/[0.05] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-300">
          {badge}
        </span>
      ) : null}
      <h2 className="text-base font-semibold tracking-tight text-zinc-100">
        {title}
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
        {description}
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
