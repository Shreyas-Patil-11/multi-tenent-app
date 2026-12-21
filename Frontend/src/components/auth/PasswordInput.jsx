import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { FloatingInput } from "../ui/Input";

// Password field with a show/hide toggle. Purely presentational.
export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);
  const Toggle = visible ? EyeOff : Eye;
  return (
    <FloatingInput
      {...props}
      type={visible ? "text" : "password"}
      icon={Lock}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          title={visible ? "Hide password" : "Show password"}
          className="focus-ring -mr-1 rounded-md p-1 text-slate-400 transition-colors hover:text-slate-700 dark:hover:text-slate-200"
        >
          <Toggle className="size-4" aria-hidden="true" />
        </button>
      }
    />
  );
}
