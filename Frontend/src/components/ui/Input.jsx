import { cn } from "../../utils/cn";
import { fieldClasses } from "../../utils/fieldStyles";


export default function Input({ icon: Icon, className, wrapperClassName, ...props }) {
  return (
    <div className={cn("relative", wrapperClassName)}>
      {Icon && (
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
        />
      )}
      <input
        className={cn(fieldClasses, "h-9 text-sm", Icon ? "pr-3 pl-9" : "px-3", className)}
        {...props}
      />
    </div>
  );
}

/**
 * Labeled input with the label sitting inside the field border (floating style).
 * The label stays raised so the real placeholder text remains visible.
 */
export function FloatingInput({ label, id, icon: Icon, trailing, className, ...props }) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "group relative block rounded-xl border border-slate-200 bg-white px-3.5 pt-2 pb-1.5 shadow-xs transition-[border-color,box-shadow] duration-150 focus-within:border-brand-500 focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand-500)_22%,transparent)] hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600",
        className,
      )}
    >
      <span className="block text-[11px] font-medium text-slate-500 transition-colors group-focus-within:text-brand-600 dark:text-slate-400 dark:group-focus-within:text-brand-300">
        {label}
      </span>
      <span className="flex items-center gap-2">
        {Icon && <Icon aria-hidden="true" className="size-4 shrink-0 text-slate-400" />}
        <input
          id={id}
          className="h-6 min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
          {...props}
        />
        {trailing}
      </span>
    </label>
  );
}
