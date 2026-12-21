import { LoaderCircle } from "lucide-react";
import { cn } from "../../utils/cn";

export default function Spinner({ className = "size-4", label }) {
  return (
    <LoaderCircle
      className={cn("animate-spin", className)}
      aria-hidden={label ? undefined : true}
      aria-label={label}
    />
  );
}
