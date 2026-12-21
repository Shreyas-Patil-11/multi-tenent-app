import { CircleAlert, CircleCheck, Info } from "lucide-react";
import { cn } from "../../utils/cn";

const TONES = {
  danger: {
    icon: CircleAlert,
    box: "border-red-200 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200",
    iconColor: "text-red-500 dark:text-red-400",
  },
  info: {
    icon: Info,
    box: "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200",
    iconColor: "text-sky-500 dark:text-sky-400",
  },
  success: {
    icon: CircleCheck,
    box: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200",
    iconColor: "text-emerald-500 dark:text-emerald-400",
  },
};

export default function Alert({ tone = "danger", className, children }) {
  const { icon: Icon, box, iconColor } = TONES[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-[13px] leading-5",
        box,
        className,
      )}
    >
      <Icon className={cn("mt-0.5 size-4 shrink-0", iconColor)} aria-hidden="true" />
      <div className="min-w-0 flex-1 break-words">{children}</div>
    </div>
  );
}
