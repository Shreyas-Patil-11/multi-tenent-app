import { MessageSquare } from "lucide-react";
import Avatar from "../ui/Avatar";
import EmptyState from "../ui/EmptyState";

export default function CommentList({ comments }) {
  if (comments.length === 0) {
    return <EmptyState icon={MessageSquare} title="No comments yet." className="py-8" />;
  }

  return (
    <ul className="space-y-4">
      {comments.map((c) => (
        <li key={c.id} className="flex gap-3">
          <Avatar name={c.authorName} size="md" />
          <div className="min-w-0 flex-1 rounded-xl rounded-tl-sm border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <strong className="text-[13px] font-semibold text-slate-900 dark:text-slate-100">
                {c.authorName}
              </strong>
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                {new Date(c.createdAt).toLocaleString()}
              </span>
            </div>
            <p className="mt-1 text-sm leading-relaxed break-words whitespace-pre-wrap text-slate-700 dark:text-slate-300">
              {c.content}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
