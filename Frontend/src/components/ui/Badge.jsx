import { cn } from "../../utils/cn";
import { PRIORITY_STYLES, TYPE_COLORS, TYPE_ICONS } from "../../utils/constants";

const TONES = {
  neutral:
    "bg-slate-100 text-slate-700 ring-slate-500/15 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-600/40",
  brand:
    "bg-brand-50 text-brand-700 ring-brand-600/20 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-400/25",
  success:
    "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/25",
  warning:
    "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/25",
  danger:
    "bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-400/10 dark:text-red-300 dark:ring-red-400/25",
};

export default function Badge({ tone = "neutral", className, children, ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] leading-4 font-medium ring-1 ring-inset",
        TONES[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

// Soft pill with a colored dot. Falls back to Medium, same as before.
export function PriorityBadge({ priority, className }) {
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] leading-4 font-medium ring-1 ring-inset",
        style.badge,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", style.dot)} aria-hidden="true" />
      {priority}
    </span>
  );
}

export function TypeIcon({ type, className = "size-4" }) {
  const Icon = TYPE_ICONS[type] || TYPE_ICONS.Task;
  return <Icon className={cn(TYPE_COLORS[type] || TYPE_COLORS.Task, className)} aria-hidden="true" />;
}

export function TypeBadge({ type, className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] leading-4 font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300",
        className,
      )}
    >
      <TypeIcon type={type} className="size-3" />
      {type}
    </span>
  );
}
