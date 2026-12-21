import { cn } from "../../utils/cn";

// Underline-style tab control. tabs: [{ id, label, count }]
export default function Tabs({ tabs, active, onChange, className }) {
  return (
    <div
      role="tablist"
      className={cn("flex gap-1 border-b border-slate-200 dark:border-slate-800", className)}
    >
      {tabs.map((tab) => {
        const selected = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={cn(
              "focus-ring relative -mb-px inline-flex items-center gap-2 rounded-t-md border-b-2 px-3 py-2 text-sm font-medium transition-colors duration-150",
              selected
                ? "border-brand-600 text-brand-700 dark:border-brand-400 dark:text-brand-300"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200",
            )}
          >
            {tab.label}
            <span
              className={cn(
                "rounded-full px-1.5 text-[11px] leading-4 tabular-nums",
                selected
                  ? "bg-brand-50 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300"
                  : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
              )}
            >
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
