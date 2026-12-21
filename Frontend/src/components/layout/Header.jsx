import { useEffect, useRef, useState } from "react";
import { Check, Copy, Users } from "lucide-react";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import { ROLE_TONES } from "../../utils/constants";

// Copy-to-clipboard chip for the invite code.
function InviteCodeChip({ code }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(String(code ?? ""));
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable (e.g. insecure context) */
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      title="Copy invite code"
      aria-label={`Copy invite code ${code}`}
      className="focus-ring inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-600 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
    >
      <span className="text-slate-400 dark:text-slate-500">Invite Code</span>
      <code className="font-mono font-medium text-slate-800 dark:text-slate-100">{code}</code>
      {copied ? (
        <Check className="size-3.5 text-emerald-500" aria-hidden="true" />
      ) : (
        <Copy className="size-3.5 text-slate-400" aria-hidden="true" />
      )}
      <span className="sr-only" aria-live="polite">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}

export default function Header({ org, onManageMembers }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="truncate text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          {org.name}
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-[13px] text-slate-500 dark:text-slate-400">Your Role:</span>
          <Badge tone={ROLE_TONES[org.role] || "neutral"}>{org.role}</Badge>
          <InviteCodeChip code={org.inviteCode} />
        </div>
      </div>
      <Button variant="soft" onClick={onManageMembers}>
        <Users className="size-4" aria-hidden="true" />
        Manage Members
      </Button>
    </header>
  );
}
