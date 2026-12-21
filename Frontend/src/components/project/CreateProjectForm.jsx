import { useState } from "react";
import { ChevronDown, FolderPlus } from "lucide-react";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { cn } from "../../utils/cn";

// Collapsible card. Opens by itself when there are no projects yet.
export default function CreateProjectForm({ form, onChange, onSubmit, hasProjects }) {
  const [open, setOpen] = useState(false);
  const expanded = open || !hasProjects;

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={expanded}
        disabled={!hasProjects}
        className="focus-ring flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left disabled:cursor-default"
      >
        <span className="flex size-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
          <FolderPlus className="size-4" aria-hidden="true" />
        </span>
        <span className="flex-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
          Create Project
        </span>
        {hasProjects && (
          <ChevronDown
            className={cn(
              "size-4 text-slate-400 transition-transform duration-150",
              expanded && "rotate-180",
            )}
            aria-hidden="true"
          />
        )}
      </button>

      {expanded && (
        <form
          onSubmit={onSubmit}
          className="grid gap-3 border-t border-slate-200 p-4 sm:grid-cols-[minmax(0,2fr)_120px_minmax(0,2fr)_auto] sm:items-end dark:border-slate-800"
        >
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Name
            </span>
            <Input
              type="text"
              placeholder="Project Name (e.g., Backend API)"
              value={form.name}
              onChange={(e) => onChange({ ...form, name: e.target.value })}
              required
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Key
            </span>
            <Input
              type="text"
              placeholder="Key (e.g., WEB)"
              value={form.key}
              onChange={(e) => onChange({ ...form, key: e.target.value.toUpperCase() })}
              maxLength={6}
              className="font-mono uppercase"
              required
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Description
            </span>
            <Input
              type="text"
              placeholder="Short description..."
              value={form.description}
              onChange={(e) => onChange({ ...form, description: e.target.value })}
            />
          </label>
          <Button type="submit">Create Project</Button>
        </form>
      )}
    </section>
  );
}
