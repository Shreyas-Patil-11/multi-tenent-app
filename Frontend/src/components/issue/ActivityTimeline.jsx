import { Activity } from "lucide-react";
import EmptyState from "../ui/EmptyState";

export default function ActivityTimeline({ activities }) {
  if (activities.length === 0) {
    return <EmptyState icon={Activity} title="No activity recorded yet." className="py-8" />;
  }

  return (
    <ol className="relative ml-2 border-l border-slate-200 dark:border-slate-800">
      {activities.map((a) => (
        <li key={a.id} className="relative pb-5 pl-6 last:pb-0">
          <span
            aria-hidden="true"
            className="absolute top-1.5 -left-[5px] size-2.5 rounded-full border-2 border-white bg-brand-500 dark:border-slate-900"
          />
          <p className="text-sm text-slate-700 dark:text-slate-300">
            <strong className="font-semibold text-slate-900 dark:text-slate-100">{a.userName}</strong>{" "}
            {a.action}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
            {new Date(a.createdAt).toLocaleString()}
          </p>
        </li>
      ))}
    </ol>
  );
}
