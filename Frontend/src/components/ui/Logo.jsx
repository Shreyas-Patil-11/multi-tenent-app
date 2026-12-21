import { Columns3 } from "lucide-react";
import { cn } from "../../utils/cn";
import { APP_NAME } from "../../utils/constants";

export default function Logo({ showName = true, className, nameClassName }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm shadow-brand-600/30">
        <Columns3 className="size-4.5" aria-hidden="true" />
      </span>
      {showName && (
        <span className={cn("text-[15px] font-semibold tracking-tight", nameClassName)}>
          {APP_NAME}
        </span>
      )}
    </span>
  );
}
