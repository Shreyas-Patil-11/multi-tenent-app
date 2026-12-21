import { cn } from "../../utils/cn";

export default function EmptyState({ icon: Icon, title, children, className }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-6 py-10 text-center dark:border-slate-700",
        className,
      )}
    >
      {Icon && (
        <span className="flex size-10 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
          <Icon className="size-5" aria-hidden="true" />
        </span>
      )}
      {title && (
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</p>
      )}
      {children && (
        <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">{children}</p>
      )}
    </div>
  );
}
