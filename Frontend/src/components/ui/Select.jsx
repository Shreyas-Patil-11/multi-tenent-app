import { ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";
import { fieldClasses } from "../../utils/fieldStyles";

const SIZES = {
  sm: "h-8 pl-3 pr-8 text-[13px]",
  md: "h-9 pl-3 pr-9 text-sm",
};

export default function Select({
  size = "md",
  pill = false,
  wrapperClassName,
  className,
  children,
  ...props
}) {
  return (
    <div className={cn("relative", wrapperClassName)}>
      <select
        className={cn(
          fieldClasses,
          "cursor-pointer appearance-none truncate",
          SIZES[size],
          pill && "rounded-full",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-slate-400"
      />
    </div>
  );
}
