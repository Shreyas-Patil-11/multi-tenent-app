import { cn } from "../../utils/cn";
import { fieldClasses } from "../../utils/fieldStyles";

export default function Textarea({ className, ...props }) {
  return (
    <textarea
      className={cn(fieldClasses, "resize-y px-3 py-2 text-sm leading-relaxed", className)}
      {...props}
    />
  );
}
