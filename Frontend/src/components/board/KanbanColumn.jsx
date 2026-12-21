import { Inbox } from "lucide-react";
import { COLUMN_DOT } from "../../utils/constants";
import { cn } from "../../utils/cn";

export default function KanbanColumn({
  status,
  count,
  isDropTarget,
  onDragOver,
  onDragLeave,
  onDrop,
  children,
}) {
  return (
    <section
      aria-label={status}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cn(
        "flex min-h-[26rem] flex-col rounded-2xl border p-2.5 transition-colors duration-150",
        isDropTarget
          ? "border-brand-400 bg-brand-50/70 dark:border-brand-500/60 dark:bg-brand-500/10"
          : "border-transparent bg-slate-100/70 dark:bg-slate-900/60",
      )}
    >
      <header className="flex items-center justify-between px-1.5 pt-1 pb-3">
        <div className="flex items-center gap-2">
          <span className={cn("size-2 rounded-full", COLUMN_DOT[status])} aria-hidden="true" />
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">{status}</h3>
        </div>
        <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-600 tabular-nums shadow-xs ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
          {count}
        </span>
      </header>

      <div className="flex flex-1 flex-col gap-2.5">
        {count === 0 ? (
          <div
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed py-10 text-xs",
              isDropTarget
                ? "border-brand-400 text-brand-600 dark:text-brand-300"
                : "border-slate-300 text-slate-400 dark:border-slate-700 dark:text-slate-500",
            )}
          >
            <Inbox className="size-5" aria-hidden="true" />
            No issues
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  );
}
