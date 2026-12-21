import { COLUMNS, COLUMN_DOT } from "../../utils/constants";
import { cn } from "../../utils/cn";

// Derived display only: everything here is computed from the issues already loaded.
export default function ProjectHeader({ project, issues, loading }) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2.5">
        <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          {project.name}
        </h2>
        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {project.key}
        </span>
      </div>
      {project.description && (
        <p className="mt-1.5 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
          {project.description}
        </p>
      )}

      <dl className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]">
        <div className="flex items-baseline gap-1.5">
          <dt className="text-slate-500 dark:text-slate-400">Total</dt>
          <dd className="font-semibold text-slate-900 tabular-nums dark:text-slate-100">
            {loading ? "–" : issues.length}
          </dd>
        </div>
        {COLUMNS.map((status) => (
          <div key={status} className="flex items-center gap-1.5">
            <span className={cn("size-2 rounded-full", COLUMN_DOT[status])} aria-hidden="true" />
            <dt className="text-slate-500 dark:text-slate-400">{status}</dt>
            <dd className="font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {loading ? "–" : issues.filter((i) => i.status === status).length}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
